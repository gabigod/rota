// Mapa offline de verdade, sem bulk download proibido.
//
// Fonte: os builds diários do Protomaps (dados OpenStreetMap em PMTiles,
// https://maps.protomaps.com/builds), feitos para extrair regiões com
// requisições HTTP Range — é o fluxo documentado deles (`pmtiles extract`).
// Aqui a extração acontece no próprio aparelho: só os tiles do corredor da
// rota (zooms 8–14, anel ao redor da linha) são baixados, um pacote por
// fase, e guardados num arquivo PMTiles local (IndexedDB). Nada de baixar
// tiles dos servidores do OpenStreetMap/CARTO em massa — a política de uso
// deles proíbe prefetch/offline; o mapa online continua como estava.
//
// Este módulo é o núcleo puro/testável: corredor, leitura/escrita PMTiles,
// planejamento (tamanho exato antes de baixar) e download com progresso.
// Quem chama injeta `fetchRange(offset, length) -> Promise<Uint8Array>`.

// Fases da volta (mesmos trechos/corredores do mapa; espelho do FASES do
// app.html). tamanhoAproxMB: medido em dez/2026 contra o build diário,
// só para dar ordem de grandeza antes do cálculo exato.
export const FASES_MAPA = [
  { id: 'nordeste', nome: 'Nordeste', ufs: ['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA', 'PI2', 'BA2'], tamanhoAproxMB: { 12: 22, 14: 52 } },
  { id: 'interior-pantanal', nome: 'Interior e Pantanal', ufs: ['TO', 'GO', 'DF', 'GO2', 'MT'], tamanhoAproxMB: { 12: 11, 14: 20 } },
  { id: 'andes-norte', nome: 'Andes do norte', ufs: ['BO', 'PEX'], tamanhoAproxMB: { 12: 17, 14: 34 } },
  { id: 'atacama-andes-centrais', nome: 'Atacama e Andes centrais', ufs: ['CL', 'AR'], tamanhoAproxMB: { 12: 21, 14: 36 } },
  { id: 'patagonia', nome: 'Patagônia', ufs: ['CL2', 'AR2', 'CL3', 'AR3', 'CL4'], tamanhoAproxMB: { 12: 13, 14: 19 } },
  { id: 'volta-atlantica', nome: 'Volta atlântica', ufs: ['AR4', 'UY', 'AR5', 'PY'], tamanhoAproxMB: { 12: 25, 14: 42 } },
  { id: 'sul-sudeste', nome: 'Sul e Sudeste', ufs: ['PR', 'SP', 'RJ', 'MG', 'BA3'], tamanhoAproxMB: { 12: 42, 14: 71 } },
];

// Anel de tiles ao redor da linha da rota, por zoom. Nos zooms baixos o
// anel é largo (contexto da região); no 14, um tile para cada lado dá um
// corredor de ~7 km de largura — rua e apoio perto da rota, sem baixar o
// continente.
export const ANEIS = { 8: 2, 9: 2, 10: 2, 11: 1, 12: 1, 13: 1, 14: 1 };
export const ZOOM_MIN = 8;
export const ZOOM_ESSENCIAL = 12;
export const ZOOM_COMPLETO = 14;

export function faixaKmDaFase(fase, ufs) {
  const porSigla = Object.fromEntries(ufs.map(u => [u.sigla, u]));
  const trechos = fase.ufs.map(s => porSigla[s]).filter(Boolean);
  return [Math.min(...trechos.map(u => u.de)), Math.max(...trechos.map(u => u.ate))];
}

// ---------- tiles ----------
// TileId do PMTiles: curva de Hilbert por zoom (spec v3).
export function zxyToTileId(z, x, y) {
  if (z === 0) return 0;
  const acc = (4 ** z - 1) / 3;
  let d = 0, xx = x, yy = y;
  for (let s = 2 ** (z - 1); s > 0; s = Math.floor(s / 2)) {
    const rx = (xx & s) > 0 ? 1 : 0;
    const ry = (yy & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) {
      if (rx === 1) { xx = s - 1 - (xx % s); yy = s - 1 - (yy % s); }
      [xx, yy] = [yy, xx];
    }
  }
  return acc + d;
}

export function lonLatParaTile(lon, lat, z) {
  const n = 2 ** z;
  const x = Math.min(n - 1, Math.max(0, Math.floor((lon + 180) / 360 * n)));
  const latR = Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI / 180;
  const y = Math.min(n - 1, Math.max(0, Math.floor((1 - Math.log(Math.tan(latR) + 1 / Math.cos(latR)) / Math.PI) / 2 * n)));
  return [x, y];
}

// Tiles do corredor entre kmA e kmB do perfil ([alt, lon, lat, uf] por km).
export function corredorTiles(perfil, kmA, kmB, { zMin = ZOOM_MIN, zMax = ZOOM_COMPLETO, aneis = ANEIS } = {}) {
  const ids = new Set();
  const porZoom = {};
  let minLon = 180, minLat = 90, maxLon = -180, maxLat = -90;
  for (let km = Math.max(0, Math.floor(kmA)); km <= Math.min(perfil.length - 1, Math.ceil(kmB)); km++) {
    const p = perfil[km];
    if (!p) continue;
    minLon = Math.min(minLon, p[1]); maxLon = Math.max(maxLon, p[1]);
    minLat = Math.min(minLat, p[2]); maxLat = Math.max(maxLat, p[2]);
  }
  for (let z = zMin; z <= zMax; z++) {
    const n = 2 ** z, r = aneis[z] ?? 1, tiles = new Set();
    for (let km = Math.max(0, Math.floor(kmA)); km <= Math.min(perfil.length - 1, Math.ceil(kmB)); km++) {
      const p = perfil[km];
      if (!p) continue;
      const [x, y] = lonLatParaTile(p[1], p[2], z);
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= n || yy >= n) continue;
        tiles.add(xx * n + yy);
      }
    }
    porZoom[z] = tiles.size;
    for (const t of tiles) ids.add(zxyToTileId(z, Math.floor(t / n), t % n));
  }
  return {
    ids: [...ids].sort((a, b) => a - b),
    porZoom,
    bbox: { minLon, minLat, maxLon, maxLat },
  };
}

// ---------- PMTiles: leitura ----------
export const COMPRESSAO = { desconhecida: 0, nenhuma: 1, gzip: 2, brotli: 3, zstd: 4 };

export function parseHeader(bytes) {
  if (bytes.length < 127 || new TextDecoder().decode(bytes.slice(0, 7)) !== 'PMTiles') {
    throw new Error('Arquivo PMTiles inválido (cabeçalho).');
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u64 = off => Number(dv.getBigUint64(off, true));
  return {
    specVersion: bytes[7],
    rootDirectoryOffset: u64(8), rootDirectoryLength: u64(16),
    metadataOffset: u64(24), metadataLength: u64(32),
    leafDirectoryOffset: u64(40), leafDirectoryLength: u64(48),
    tileDataOffset: u64(56), tileDataLength: u64(64),
    numAddressedTiles: u64(72), numTileEntries: u64(80), numTileContents: u64(88),
    clustered: bytes[96] === 1,
    internalCompression: bytes[97],
    tileCompression: bytes[98],
    tileType: bytes[99],
    minZoom: bytes[100], maxZoom: bytes[101],
    minLon: dv.getInt32(102, true) / 1e7, minLat: dv.getInt32(106, true) / 1e7,
    maxLon: dv.getInt32(110, true) / 1e7, maxLat: dv.getInt32(114, true) / 1e7,
    centerZoom: bytes[118],
    centerLon: dv.getInt32(119, true) / 1e7, centerLat: dv.getInt32(123, true) / 1e7,
  };
}

function lerVarints(bytes) {
  let pos = 0;
  return {
    proximo() {
      let v = 0, shift = 0;
      for (;;) {
        const b = bytes[pos++];
        v += (b & 0x7f) * 2 ** shift;
        if (!(b & 0x80)) return v;
        shift += 7;
        if (shift > 56) throw new Error('Diretório PMTiles inválido.');
      }
    },
  };
}

// Diretório PMTiles -> [{ id, run, len, off }] (run 0 = diretório-folha).
export function parseDirectory(bytes) {
  const rd = lerVarints(bytes);
  const n = rd.proximo();
  const ids = [];
  let ultimo = 0;
  for (let i = 0; i < n; i++) { ultimo += rd.proximo(); ids.push(ultimo); }
  const runs = Array.from({ length: n }, () => rd.proximo());
  const lens = Array.from({ length: n }, () => rd.proximo());
  const entradas = [];
  let prevOff = 0, prevLen = 0;
  for (let i = 0; i < n; i++) {
    const v = rd.proximo();
    const off = v === 0 ? prevOff + prevLen : v - 1;
    entradas.push({ id: ids[i], run: runs[i], len: lens[i], off });
    prevOff = off; prevLen = lens[i];
  }
  return entradas;
}

export function serializeDirectory(entradas) {
  const out = [];
  const varint = v => {
    let x = v;
    for (;;) {
      const b = x % 128;
      x = Math.floor(x / 128);
      if (x === 0) { out.push(b); return; }
      out.push(b | 0x80);
    }
  };
  varint(entradas.length);
  let ultimo = 0;
  for (const e of entradas) {
    if (e.id < ultimo) throw new Error('Diretório PMTiles: entradas fora de ordem.');
    varint(e.id - ultimo); ultimo = e.id;
  }
  for (const e of entradas) varint(e.run);
  for (const e of entradas) varint(e.len);
  let prevOff = 0, prevLen = 0;
  entradas.forEach((e, i) => {
    varint(i > 0 && e.off === prevOff + prevLen ? 0 : e.off + 1);
    prevOff = e.off; prevLen = e.len;
  });
  return new Uint8Array(out);
}

export async function descomprimir(bytes, compressao) {
  if (compressao === COMPRESSAO.nenhuma || compressao === COMPRESSAO.desconhecida) return bytes;
  if (compressao !== COMPRESSAO.gzip) throw new Error('Compressão PMTiles não suportada: ' + compressao);
  if (typeof DecompressionStream === 'undefined') throw new Error('Este aparelho não sabe descomprimir gzip.');
  const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(fluxo).arrayBuffer());
}

// ---------- planejamento (tamanho exato antes de baixar) ----------
// Anda pelos diretórios do arquivo remoto (poucos MB) e devolve as entradas
// dos tiles pedidos + a lista de conteúdos únicos com o tamanho total.
export async function planejarExtracao({ fetchRange, ids, signal, aoProgresso }) {
  const cabeca = await fetchRange(0, 16384);
  const header = parseHeader(cabeca);
  let rootRaw;
  if (header.rootDirectoryOffset + header.rootDirectoryLength <= cabeca.length) {
    rootRaw = cabeca.slice(header.rootDirectoryOffset, header.rootDirectoryOffset + header.rootDirectoryLength);
  } else {
    rootRaw = await fetchRange(header.rootDirectoryOffset, header.rootDirectoryLength);
  }
  const root = parseDirectory(await descomprimir(rootRaw, header.internalCompression));

  const ordenados = [...ids].sort((a, b) => a - b);
  const entradas = []; // { id, off, len } um por tile pedido encontrado
  const folhasParaBuscar = [];
  let wi = 0;
  for (let ri = 0; ri < root.length && wi < ordenados.length; ri++) {
    const e = root[ri];
    const proximoId = ri + 1 < root.length ? root[ri + 1].id : Infinity;
    const naFaixa = [];
    while (wi < ordenados.length && ordenados[wi] < proximoId) {
      if (ordenados[wi] >= e.id) naFaixa.push(ordenados[wi]);
      wi++;
    }
    if (!naFaixa.length) continue;
    if (e.run > 0) {
      for (const id of naFaixa) if (id < e.id + e.run) entradas.push({ id, off: e.off, len: e.len });
    } else {
      folhasParaBuscar.push({ folha: e, naFaixa });
    }
  }

  let folhasFeitas = 0;
  const fila = [...folhasParaBuscar];
  const trabalhadores = Array.from({ length: Math.min(6, fila.length) }, async () => {
    while (fila.length) {
      if (signal?.aborted) throw new DOMException('Cancelado', 'AbortError');
      const { folha, naFaixa } = fila.shift();
      const raw = await fetchRange(header.leafDirectoryOffset + folha.off, folha.len);
      const leaf = parseDirectory(await descomprimir(raw, header.internalCompression));
      let li = 0;
      for (const id of naFaixa) {
        while (li < leaf.length - 1 && leaf[li + 1].id <= id) li++;
        const le = leaf[li];
        if (le && le.run > 0 && id >= le.id && id < le.id + le.run) entradas.push({ id, off: le.off, len: le.len });
      }
      folhasFeitas++;
      aoProgresso?.({ fase: 'planejando', feito: folhasFeitas, total: folhasParaBuscar.length });
    }
  });
  await Promise.all(trabalhadores);

  entradas.sort((a, b) => a.id - b.id);
  const conteudosPorOff = new Map();
  for (const e of entradas) if (!conteudosPorOff.has(e.off)) conteudosPorOff.set(e.off, e.len);
  const conteudos = [...conteudosPorOff.entries()].map(([off, len]) => ({ off, len })).sort((a, b) => a.off - b.off);
  const bytesTiles = conteudos.reduce((t, c) => t + c.len, 0);
  return {
    header,
    entradas,
    conteudos,
    tilesPedidos: ordenados.length,
    tilesEncontrados: entradas.length,
    bytesTiles,
    // diretório + metadados + cabeçalho: estimativa generosa do arquivo final
    bytesEstimados: bytesTiles + entradas.length * 8 + 4096,
  };
}

// ---------- escrita do pacote ----------
function montarCabecalho({ rootLen, metaLen, tileDataLen, numAddressed, numEntries, numContents, tileCompression, tileType, minZoom, maxZoom, bbox }) {
  const bytes = new Uint8Array(127);
  const dv = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('PMTiles'), 0);
  bytes[7] = 3;
  const u64 = (off, v) => dv.setBigUint64(off, BigInt(v), true);
  const rootOff = 127;
  const metaOff = rootOff + rootLen;
  const leafOff = metaOff + metaLen;
  const tileOff = leafOff; // sem diretórios-folha: tudo na raiz
  u64(8, rootOff); u64(16, rootLen);
  u64(24, metaOff); u64(32, metaLen);
  u64(40, leafOff); u64(48, 0);
  u64(56, tileOff); u64(64, tileDataLen);
  u64(72, numAddressed); u64(80, numEntries); u64(88, numContents);
  bytes[96] = 1; // clustered: conteúdos na ordem das entradas
  bytes[97] = COMPRESSAO.nenhuma;
  bytes[98] = tileCompression;
  bytes[99] = tileType;
  bytes[100] = minZoom; bytes[101] = maxZoom;
  const e7 = v => Math.round(v * 1e7);
  dv.setInt32(102, e7(bbox.minLon), true); dv.setInt32(106, e7(bbox.minLat), true);
  dv.setInt32(110, e7(bbox.maxLon), true); dv.setInt32(114, e7(bbox.maxLat), true);
  bytes[118] = Math.min(maxZoom, 10);
  dv.setInt32(119, e7((bbox.minLon + bbox.maxLon) / 2), true);
  dv.setInt32(123, e7((bbox.minLat + bbox.maxLat) / 2), true);
  return bytes;
}

// Monta as partes do arquivo PMTiles local a partir das entradas planejadas
// e dos bytes de cada conteúdo (Map offDeOrigem -> Uint8Array).
export function montarPacote({ entradas, conteudoPorOff, headerOrigem, bbox, zMin, zMax, metadata }) {
  const ordenadas = [...entradas].sort((a, b) => a.id - b.id);
  // conteúdos únicos na ordem em que aparecem nas entradas (clustered)
  const novoOff = new Map();
  const partesTiles = [];
  let cursor = 0;
  for (const e of ordenadas) {
    if (!novoOff.has(e.off)) {
      const bytes = conteudoPorOff.get(e.off);
      if (!bytes) throw new Error('Faltou o conteúdo de um tile no download.');
      novoOff.set(e.off, cursor);
      partesTiles.push(bytes);
      cursor += bytes.length;
    }
  }
  // entradas do diretório, juntando ids consecutivos com o mesmo conteúdo
  const dirEntradas = [];
  for (const e of ordenadas) {
    const off = novoOff.get(e.off);
    const ultima = dirEntradas[dirEntradas.length - 1];
    if (ultima && ultima.off === off && ultima.id + ultima.run === e.id) ultima.run++;
    else dirEntradas.push({ id: e.id, run: 1, len: e.len, off });
  }
  const dirBytes = serializeDirectory(dirEntradas);
  const metaBytes = new TextEncoder().encode(JSON.stringify(metadata || {}));
  const cabecalho = montarCabecalho({
    rootLen: dirBytes.length, metaLen: metaBytes.length, tileDataLen: cursor,
    numAddressed: ordenadas.length, numEntries: dirEntradas.length, numContents: novoOff.size,
    tileCompression: headerOrigem.tileCompression, tileType: headerOrigem.tileType,
    minZoom: zMin, maxZoom: zMax, bbox,
  });
  return {
    partes: [cabecalho, dirBytes, metaBytes, ...partesTiles],
    bytes: 127 + dirBytes.length + metaBytes.length + cursor,
    numEntradas: dirEntradas.length,
    numConteudos: novoOff.size,
  };
}

// ---------- download ----------
// Baixa os conteúdos do plano com requisições Range agrupadas (conteúdos
// vizinhos no arquivo de origem vão numa requisição só), com progresso em
// bytes e cancelamento. Devolve o Blob do pacote PMTiles local.
export async function baixarPacote({ fetchRange, plano, bbox, zMin, zMax, metadata, signal, aoProgresso }) {
  const { header, conteudos } = plano;
  // agrupa conteúdos próximos (folga de até 64 KB entre eles, teto de 8 MB)
  const grupos = [];
  for (const c of conteudos) {
    const g = grupos[grupos.length - 1];
    if (g && c.off - (g.off + g.len) <= 65536 && c.off + c.len - g.off <= 8 * 1024 * 1024) {
      g.len = c.off + c.len - g.off;
      g.conteudos.push(c);
    } else {
      grupos.push({ off: c.off, len: c.len, conteudos: [c] });
    }
  }
  const conteudoPorOff = new Map();
  let bytesBaixados = 0;
  const total = plano.bytesTiles;
  const fila = [...grupos];
  const trabalhadores = Array.from({ length: Math.min(4, fila.length) }, async () => {
    while (fila.length) {
      if (signal?.aborted) throw new DOMException('Cancelado', 'AbortError');
      const g = fila.shift();
      const bytes = await fetchRange(header.tileDataOffset + g.off, g.len);
      if (bytes.length < g.len) throw new Error('Download incompleto de um trecho do mapa. Tente de novo.');
      for (const c of g.conteudos) {
        conteudoPorOff.set(c.off, bytes.subarray(c.off - g.off, c.off - g.off + c.len));
        bytesBaixados += c.len;
      }
      aoProgresso?.({ fase: 'baixando', feito: bytesBaixados, total });
    }
  });
  await Promise.all(trabalhadores);
  const pacote = montarPacote({ entradas: plano.entradas, conteudoPorOff, headerOrigem: header, bbox, zMin, zMax, metadata });
  return { blob: new Blob(pacote.partes, { type: 'application/octet-stream' }), bytes: pacote.bytes, numConteudos: pacote.numConteudos };
}

// ---------- transporte HTTP ----------
// O build.protomaps.com responde 206 ao Range, mas SEM
// Access-Control-Allow-Origin: no WebView do Android o fetch é bloqueado
// por CORS ("Failed to fetch" no aparelho, dez/2026). No APK, quem chama
// injeta `httpNativo` (CapacitorHttp, rede nativa, sem CORS); na web fica
// o fetch normal. httpNativo(url, headers) -> { status, data }, com data
// em base64 (resposta arraybuffer do CapacitorHttp no Android), ArrayBuffer
// ou Uint8Array.
export function base64ParaBytes(b64) {
  const limpo = String(b64).replace(/\s/g, '');
  const bin = atob(limpo);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

const erroCancelado = () => new DOMException('Cancelado', 'AbortError');
const erroRede = () => new Error('Não consegui falar com o servidor de mapas. Confira sua internet e tente de novo.');

// fetchRange de verdade: Range sobre a URL do build, pelo transporte
// nativo quando injetado (APK) ou pelo fetch (web).
export function fetchRangeHttp(url, signal, httpNativo = null) {
  return async (offset, length) => {
    if (signal?.aborted) throw erroCancelado();
    const headers = { Range: `bytes=${offset}-${offset + length - 1}` };
    let status, bytes;
    try {
      if (httpNativo) {
        const r = await httpNativo(url, headers);
        // CapacitorHttp não cancela no meio: se cancelou durante, descarta.
        if (signal?.aborted) throw erroCancelado();
        status = r.status;
        bytes = typeof r.data === 'string' ? base64ParaBytes(r.data)
          : r.data instanceof Uint8Array ? r.data
          : new Uint8Array(r.data);
      } else {
        const r = await fetch(url, { headers, signal });
        status = r.status;
        bytes = new Uint8Array(await r.arrayBuffer());
      }
    } catch (e) {
      if (e?.name === 'AbortError') throw e;
      throw erroRede();
    }
    if (status !== 206 && (status < 200 || status >= 300)) {
      throw new Error(`O servidor de mapas respondeu ${status}. Tente de novo daqui a pouco.`);
    }
    if (status === 200 && bytes.length > length) {
      // servidor ignorou o Range: recorta localmente (só acontece no começo)
      return bytes.subarray(offset, offset + length);
    }
    return bytes;
  };
}

export const URL_BUILDS = 'https://build-metadata.protomaps.dev/builds.json';
export const urlDoBuild = chave => `https://build.protomaps.com/${chave}`;

// Descobre o build diário mais recente do Protomaps.
export async function buildMaisRecente(fetchFn = fetch) {
  let r;
  try {
    r = await fetchFn(URL_BUILDS);
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    throw erroRede();
  }
  if (!r.ok) throw new Error('Não consegui descobrir o mapa mais recente do Protomaps.');
  const builds = await r.json();
  const ultimo = builds[builds.length - 1];
  if (!ultimo?.key) throw new Error('Lista de mapas do Protomaps vazia.');
  return { chave: ultimo.key, url: urlDoBuild(ultimo.key), versao: ultimo.version || null };
}
