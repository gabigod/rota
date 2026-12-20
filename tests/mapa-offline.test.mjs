import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { PMTiles } from 'pmtiles';
import {
  zxyToTileId, corredorTiles, parseHeader, parseDirectory, serializeDirectory,
  planejarExtracao, baixarPacote, montarPacote, FASES_MAPA, faixaKmDaFase,
  fetchRangeHttp, base64ParaBytes, buildMaisRecente,
} from '../src/mapa-offline.js';
import { readFileSync } from 'node:fs';

test('zxyToTileId bate com os valores da spec PMTiles', () => {
  assert.equal(zxyToTileId(0, 0, 0), 0);
  assert.equal(zxyToTileId(1, 0, 0), 1);
  assert.equal(zxyToTileId(1, 1, 0), 4);
  assert.equal(zxyToTileId(1, 1, 1), 3);
  assert.equal(zxyToTileId(1, 0, 1), 2);
  assert.equal(zxyToTileId(8, 86, 140), 53443);
  assert.equal(zxyToTileId(12, 1337, 2222), 13672210);
  assert.equal(zxyToTileId(14, 5123, 9876), 216110730);
  assert.equal(zxyToTileId(14, 0, 16383), 178956970);
});

test('corredor: tiles ao redor da linha, sem baixar o continente', () => {
  // perfil sintético: 100 km em linha reta perto de Salvador
  const perfil = Array.from({ length: 101 }, (_, i) => [10, -38.5 + i * 0.01, -13 + i * 0.005, 'BA']);
  const c = corredorTiles(perfil, 0, 100, { zMin: 8, zMax: 14 });
  assert.deepEqual(c.ids, [...c.ids].sort((a, b) => a - b));
  assert.equal(new Set(c.ids).size, c.ids.length);
  assert.ok(c.porZoom[14] > c.porZoom[12] && c.porZoom[12] > c.porZoom[8]);
  assert.ok(c.porZoom[14] < 400, 'corredor de 100 km no z14 é enxuto');
  assert.ok(c.bbox.minLon <= -38.5 && c.bbox.maxLon >= -37.5);
});

test('fases do mapa cobrem a rota inteira sem buraco', () => {
  const D = JSON.parse(readFileSync(new URL('../dados/rota.json', import.meta.url), 'utf8'));
  let esperado = 0;
  for (const fase of FASES_MAPA) {
    const [a, b] = faixaKmDaFase(fase, D.ufs);
    assert.equal(a, esperado, `${fase.nome} começa onde a anterior terminou`);
    esperado = b + 1;
  }
  assert.equal(esperado - 1, D.perfil.length - 1);
});

test('diretório PMTiles: serializa e relê igual (offsets contíguos ou não)', () => {
  const entradas = [
    { id: 10, run: 3, len: 100, off: 0 },
    { id: 20, run: 1, len: 50, off: 100 }, // contíguo
    { id: 25, run: 2, len: 70, off: 900 }, // salto
    { id: 1000, run: 1, len: 5, off: 970 },
  ];
  assert.deepEqual(parseDirectory(serializeDirectory(entradas)), entradas);
});

// Arquivo PMTiles de origem sintético, com diretório-folha gzipado igual ao
// build do Protomaps: raiz -> folha -> tiles (com conteúdo repetido).
function arquivoOrigem() {
  const tileA = new TextEncoder().encode('tile-A'.repeat(20));
  const tileB = new TextEncoder().encode('tile-B'.repeat(10));
  const ids = [zxyToTileId(10, 300, 550), zxyToTileId(10, 301, 550), zxyToTileId(10, 302, 550), zxyToTileId(11, 600, 1100)];
  // ordem de Hilbert, não de x: ids[2] vem antes de ids[0]
  const leaf = serializeDirectory([
    { id: ids[2], run: 1, len: tileB.length, off: tileA.length },
    { id: ids[0], run: 2, len: tileA.length, off: 0 }, // ids[0] e ids[1] dividem o conteúdo
    { id: ids[3], run: 1, len: tileA.length, off: 0 },
  ]);
  const leafGz = gzipSync(leaf);
  const root = serializeDirectory([{ id: ids[2], run: 0, len: leafGz.length, off: 0 }]);
  const rootGz = gzipSync(root);
  const meta = new TextEncoder().encode('{"name":"origem"}');
  const cab = new Uint8Array(127);
  const dv = new DataView(cab.buffer);
  cab.set(new TextEncoder().encode('PMTiles'), 0);
  cab[7] = 3;
  const u64 = (o, v) => dv.setBigUint64(o, BigInt(v), true);
  const rootOff = 127, metaOff = rootOff + rootGz.length;
  const leafOff = metaOff + meta.length, tileOff = leafOff + leafGz.length;
  u64(8, rootOff); u64(16, rootGz.length);
  u64(24, metaOff); u64(32, meta.length);
  u64(40, leafOff); u64(48, leafGz.length);
  u64(56, tileOff); u64(64, tileA.length + tileB.length);
  u64(72, 4); u64(80, 3); u64(88, 2);
  cab[96] = 1; cab[97] = 2; cab[98] = 1; cab[99] = 1; // gzip interno, tile sem compressão, MVT
  cab[100] = 0; cab[101] = 15;
  const bytes = new Uint8Array(tileOff + tileA.length + tileB.length);
  bytes.set(cab, 0); bytes.set(rootGz, rootOff); bytes.set(meta, metaOff);
  bytes.set(leafGz, leafOff); bytes.set(tileA, tileOff); bytes.set(tileB, tileOff + tileA.length);
  return { bytes, ids, tileA, tileB };
}

test('planejar + baixar: extrai só os tiles pedidos e o pacote abre no leitor PMTiles', async () => {
  const { bytes, ids, tileA, tileB } = arquivoOrigem();
  const fetchRange = async (off, len) => bytes.subarray(off, off + len);
  const pedidos = [ids[0], ids[2], ids[3], zxyToTileId(10, 999, 999)]; // um não existe
  const plano = await planejarExtracao({ fetchRange, ids: pedidos });
  assert.equal(plano.tilesPedidos, 4);
  assert.equal(plano.tilesEncontrados, 3);
  assert.equal(plano.conteudos.length, 2); // conteúdo repetido conta uma vez
  assert.equal(plano.bytesTiles, tileA.length + tileB.length);

  const progresso = [];
  const { blob, bytes: total } = await baixarPacote({
    fetchRange, plano,
    bbox: { minLon: -40, minLat: -15, maxLon: -37, maxLat: -12 },
    zMin: 8, zMax: 14,
    metadata: { name: 'teste', attribution: '© OpenStreetMap' },
    aoProgresso: p => progresso.push(p),
  });
  assert.ok(total > plano.bytesTiles);
  assert.equal(progresso.at(-1).feito, plano.bytesTiles);

  const pacote = new Uint8Array(await blob.arrayBuffer());
  const header = parseHeader(pacote);
  assert.equal(header.minZoom, 8);
  assert.equal(header.maxZoom, 14);
  assert.equal(header.numAddressedTiles, 3);

  const leitor = new PMTiles({
    getKey: () => 'teste',
    getBytes: async (off, len) => ({ data: pacote.slice(off, off + len).buffer }),
  });
  const t0 = await leitor.getZxy(10, 300, 550);
  assert.deepEqual(new Uint8Array(t0.data), tileA);
  const t2 = await leitor.getZxy(10, 302, 550);
  assert.deepEqual(new Uint8Array(t2.data), tileB);
  const t3 = await leitor.getZxy(11, 600, 1100);
  assert.deepEqual(new Uint8Array(t3.data), tileA);
  assert.equal(await leitor.getZxy(10, 301, 550), undefined); // não foi pedido
});

test('montarPacote junta ids consecutivos com o mesmo conteúdo (run)', () => {
  const conteudo = new TextEncoder().encode('x'.repeat(50));
  const { partes, numEntradas, numConteudos } = montarPacote({
    entradas: [
      { id: 100, off: 0, len: 50 }, { id: 101, off: 0, len: 50 }, { id: 103, off: 0, len: 50 },
    ],
    conteudoPorOff: new Map([[0, conteudo]]),
    headerOrigem: { tileCompression: 1, tileType: 1 },
    bbox: { minLon: -40, minLat: -15, maxLon: -37, maxLat: -12 },
    zMin: 8, zMax: 12, metadata: {},
  });
  assert.equal(numConteudos, 1);
  assert.equal(numEntradas, 2); // run de 2 + 1
  assert.ok(partes.length >= 4);
});

// Regressão dez/2026: no APK o fetch do WebView era bloqueado por CORS
// (build.protomaps.com sem Access-Control-Allow-Origin) e o download
// morria com "Failed to fetch". No nativo, o Range vai pelo CapacitorHttp,
// que devolve arraybuffer em base64.
test('transporte nativo: Range pelo http injetado, base64 decodificado', async () => {
  const esperado = new Uint8Array([0, 1, 2, 250, 251, 252, 80, 77]); // inclui bytes altos
  let urlVista, headersVistos;
  const httpNativo = async (url, headers) => {
    urlVista = url; headersVistos = headers;
    // base64 com quebra de linha, como o Base64.DEFAULT do Android
    return { status: 206, data: Buffer.from(esperado).toString('base64').replace(/(.{4})/g, '$1\n') };
  };
  const fetchRange = fetchRangeHttp('https://build.protomaps.com/x.pmtiles', null, httpNativo);
  assert.deepEqual(await fetchRange(100, esperado.length), esperado);
  assert.equal(urlVista, 'https://build.protomaps.com/x.pmtiles');
  assert.equal(headersVistos.Range, `bytes=100-${100 + esperado.length - 1}`);
});

test('transporte nativo: status de erro vira mensagem em português', async () => {
  const fetchRange = fetchRangeHttp('https://x', null, async () => ({ status: 503, data: '' }));
  await assert.rejects(fetchRange(0, 10), /servidor de mapas respondeu 503/);
});

test('falha de rede não vaza "Failed to fetch" cru', async () => {
  const fetchRange = fetchRangeHttp('https://x', null, async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(fetchRange(0, 10), e => {
    assert.match(e.message, /Confira sua internet/);
    assert.doesNotMatch(e.message, /Failed to fetch/);
    return true;
  });
  await assert.rejects(
    buildMaisRecente(async () => { throw new TypeError('Failed to fetch'); }),
    /Confira sua internet/,
  );
});

test('cancelamento: antes e durante o transporte nativo', async () => {
  const c1 = new AbortController(); c1.abort();
  const f1 = fetchRangeHttp('https://x', c1.signal, async () => ({ status: 206, data: '' }));
  await assert.rejects(f1(0, 10), e => e.name === 'AbortError');

  const c2 = new AbortController();
  const f2 = fetchRangeHttp('https://x', c2.signal, async () => {
    c2.abort(); // cancelou enquanto baixava: resultado é descartado
    return { status: 206, data: Buffer.from([1, 2, 3]).toString('base64') };
  });
  await assert.rejects(f2(0, 3), e => e.name === 'AbortError');
});

test('base64ParaBytes ignora espaços e quebras de linha', () => {
  assert.deepEqual(base64ParaBytes('UE1U\n aWxl\r\ncw=='), new TextEncoder().encode('PMTiles'));
});
