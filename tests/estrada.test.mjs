import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pontoNaRota, paradasAoRedor, ateProximaParada, aguaParaGap, aguaTexto, paisNoKm } from '../src/estrada.js';

const dados = JSON.parse(readFileSync(new URL('../dados/rota.json', import.meta.url), 'utf8'));
const paradas = dados.stops.filter(s => !s.lateral);
const ctx = { perfil: dados.perfil, paradas, etapas: dados.etapas };

test('rota principal intacta: 26.545 km e paradas originais presentes', () => {
  assert.equal(Math.round(dados.regiao.km), 26545);
  assert.equal(dados.perfil.length - 1, 26544);
  assert.ok(paradas.length >= 210);
  const opcionais = dados.stops.filter(s => s.opcional);
  assert.ok(opcionais.length >= 30, 'opcionais antigos + 16 novos');
  for (const id of ['serra-confusoes', 'canions-viana', 'vinicunca', 'saltos-monday', 'el-shincal', 'death-road',
    'sillustani', 'ponta-do-mel', 'costa-do-conde', 'pali-aike', 'lago-puelo', 'grutas-del-palacio',
    'prudentopolis', 'cananeia-cardoso', 'ilha-do-mel', 'laguna-blanca']) {
    const s = dados.stops.find(x => x.id === id);
    assert.ok(s, id);
    assert.equal(s.lateral, true, id);
    assert.equal(s.opcional, true, id);
    assert.ok(dados.stops.some(x => x.id === s.de), id + ' tem âncora');
  }
});

test('Cânions do Viana: traçado preciso, GPX e km extra medidos', () => {
  const s = dados.stops.find(x => x.id === 'canions-viana');
  assert.equal(s.tracado_preciso, true);
  assert.equal(s.distancia_desvio, 270);
  assert.equal(s.km_extra, 156);
  assert.ok(dados.laterais['canions-viana'].length > 100, 'linha sobre as estradas, não reta');
  const gpx = readFileSync(new URL('../public/' + s.gpx.arquivo, import.meta.url), 'utf8');
  assert.ok((gpx.match(/<trkpt /g) || []).length > 1000, 'GPX do desvio com pontos do traçado');
});

test('desvios: todos com traçado medido ou acesso, GPX e distância', () => {
  const lat = dados.stops.filter(s => s.lateral);
  assert.equal(lat.length, 49);
  assert.equal(lat.filter(s => s.tracado_preciso).length, 35);
  assert.equal(lat.filter(s => s.acesso_desvio).length, 14);
  for (const s of lat) {
    assert.ok(s.distancia_desvio > 0, s.id + ' distância medida');
    assert.ok(dados.laterais[s.id].length > 1, s.id + ' linha no mapa');
    const gpx = readFileSync(new URL('../public/' + s.gpx.arquivo, import.meta.url), 'utf8');
    assert.ok((gpx.match(/<trkpt /g) || []).length > 2, s.id + ' GPX com traçado');
  }
  const paine = dados.stops.find(s => s.id === 'paine');
  assert.equal(paine.km_extra, 285, 'Paine corrigido de 218 para o medido');
  const pratinha = dados.stops.find(s => s.id === 'pratinha');
  assert.ok(pratinha.km_extra > 250 && pratinha.km_extra < 350,
    'acumulado da Chapada coerente com os trechos medidos');
  assert.equal(dados.regiao.km_opcionais,
    dados.stops.filter(s => s.opcional).reduce((a, s) => a + (s.km_extra || 0), 0));
  assert.equal(dados.regiao.km_laterais,
    lat.filter(s => !s.opcional).reduce((a, s) => a + (s.km_extra || 0), 0));
});

test('GPS: ponto perto de Salvador cai no km certo da rota', () => {
  const salvador = dados.stops.find(s => s.id === 'salvador');
  const p = pontoNaRota(dados.perfil, salvador.lat, salvador.lon);
  assert.ok(Math.abs(p.km - salvador.km) < 5, `km ${p.km} vs ${salvador.km}`);
  assert.ok(p.distanciaKm < 2);
});

test('GPS fallback: coordenada inválida devolve null (tela pede km manual)', () => {
  assert.equal(pontoNaRota(dados.perfil, NaN, -42), null);
  assert.equal(pontoNaRota([], -13, -42), null);
});

test('próxima parada a partir do km 0 e do meio da rota', () => {
  const ini = paradasAoRedor(paradas, 0);
  assert.equal(ini.anterior.id, 'tanque-novo');
  assert.equal(ini.proxima.id, 'paramirim');
  const meio = ateProximaParada(ctx, 762); // Salvador
  assert.equal(meio.proxima.id, 'praia-do-forte');
  assert.ok(meio.kmFaltam > 80 && meio.kmFaltam < 95);
  assert.ok(meio.subida >= 0);
  const fim = ateProximaParada(ctx, 26545);
  assert.equal(fim.proxima, null);
});

test('água: valor real sem teto; gap enorme vira alerta multidia', () => {
  assert.equal(aguaTexto({ agua: 24, rios: false }), '24 L');
  assert.match(aguaTexto({ agua: 3, rios: true }), /filtro/);
  assert.match(aguaTexto({ agua: 23, gap: 384, multidia: true }), /multidia/);
  for (const e of dados.etapas) {
    if (e.gap > 120 && !e.rios) assert.equal(e.multidia, true, `${e.de}->${e.para}`);
  }
});

test('soma das etapas fecha com o total (Cerro Sombrero corrigido)', () => {
  const soma = dados.etapas.reduce((a, e) => a + e.km, 0);
  assert.ok(Math.abs(soma - dados.regiao.km) < 0.2, `${soma} vs ${dados.regiao.km}`);
  const cerro = dados.etapas.find(e => e.de === 'cerro-sombrero' && e.para === 'punta-delgada');
  assert.equal(cerro.km, 40.7);
  assert.ok(cerro.subida > 0 && cerro.barco.km === 8);
});

test('apoios: só cidades, ordenadas por km, gaps coerentes', () => {
  assert.ok(dados.apoios.length > 200, `${dados.apoios.length} cidades`);
  for (let i = 1; i < dados.apoios.length; i++) assert.ok(dados.apoios[i].km >= dados.apoios[i - 1].km);
  for (const a of dados.apoios) {
    assert.equal(a.tipo, 'cidade', a.nome);
    assert.ok(a.dist <= 5 && a.nome && a.lat && a.lon, a.nome);
  }
  // nenhuma vila/povoado vazou para as cidades das etapas
  for (const e of dados.etapas) for (const c of e.cidades || []) assert.equal(c[2], 'cidade', c[0]);
  assert.ok(!dados.apoios.some(a => a.nome === 'Garayalde'), 'Garayalde é povoado: fora');
  // gap de cada etapa bate com as cidades + paradas que a delimitam
  const byId = Object.fromEntries(dados.stops.map(x => [x.id, x]));
  for (const e of dados.etapas) {
    if (!e.km || (e.barco && !e.cidades)) continue;
    const pos = [0, ...(e.cidades || []).map(c => c[1]), e.km].sort((x, y) => x - y);
    const gap = Math.max(...pos.slice(1).map((v, i) => v - pos[i]));
    assert.ok(Math.abs(gap - e.gap) <= 2, `${e.de}->${e.para}: gap ${e.gap} vs ${gap}`);
    assert.ok(byId[e.de] && byId[e.para]);
  }
});

test('sem falso apoio do outro lado da água', () => {
  const casos = [['natales', 'punta-arenas', 'Porvenir'],
                 ['mar-del-plata', 'buenos-aires', 'Colonia del Sacramento'],
                 ['paso-libres', 'posadas', 'Encarnación']];
  for (const [de, para, nome] of casos) {
    const e = dados.etapas.find(x => x.de === de && x.para === para);
    assert.ok(!e.cidades.some(c => c[0] === nome), `${nome} fora de ${de}->${para}`);
  }
});

test('pernoite em gap longo, mesmo com rio ou regra regional', () => {
  for (const e of dados.etapas) if (e.gap > 90) assert.equal(e.pernoite, true, `${e.de}->${e.para} gap ${e.gap}`);
});

test('GPX inteiro: waypoints = paradas, aproximados nomeados, Viana presente', () => {
  const gpx = readFileSync(new URL('../public/gpx/ne.xml', import.meta.url), 'utf8');
  assert.equal((gpx.match(/<wpt /g) || []).length, dados.stops.length);
  assert.match(gpx, /Aproximado: Río Gallegos/);
  assert.match(gpx, /Aproximado: Salto/);
  assert.match(gpx, /Cânions do Viana/);
  assert.equal(dados.gpx.NE.pontos, (gpx.match(/<trkpt /g) || []).length);
});

test('GPX regional denso: espaçamento mediano do track principal < 150 m', () => {
  const hav = (a, b) => { const p = Math.PI / 180, h = Math.sin((b[0] - a[0]) * p / 2) ** 2 + Math.cos(a[0] * p) * Math.cos(b[0] * p) * Math.sin((b[1] - a[1]) * p / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(h)); };
  for (const uf of ['BA', 'AR', 'BO']) {
    const gpx = readFileSync(new URL(`../public/gpx/${uf.toLowerCase()}.xml`, import.meta.url), 'utf8');
    const principal = gpx.split('<trk>')[1].split('</trk>')[0];
    const pts = [...principal.matchAll(/<trkpt lat="([-\d.]+)" lon="([-\d.]+)"/g)].map(m => [Number(m[1]), Number(m[2])]);
    const dists = pts.slice(1).map((p, i) => hav(pts[i], p)).filter(d => d > 0 && d < 5000).sort((x, y) => x - y);
    const mediana = dists[Math.floor(dists.length / 2)];
    assert.ok(mediana < 150, `${uf}: mediana ${Math.round(mediana)} m`);
  }
});

test('linha colorida por fase usa a geometria de dados.linha, não o perfil', () => {
  const html = readFileSync(new URL('../src/app.html', import.meta.url), 'utf8');
  const fn = html.slice(html.indexOf('function faseSegments()'), html.indexOf('const PROG_NOME'));
  assert.match(fn, /flatLL/);            // pontos de dados.linha (routeLL)
  assert.doesNotMatch(fn, /i % 2/);      // nada de amostrar o perfil a cada 2 km
  assert.match(html, /const routeLL = DATA\.linha/);
});

test('água estimada cresce com o trecho sem cidade, sem teto', () => {
  assert.ok(aguaParaGap(300) > 20);
  assert.ok(aguaParaGap(300) > aguaParaGap(100));
  assert.ok(aguaParaGap(100, true) < aguaParaGap(100, false)); // serra/frio bebe menos
  assert.equal(aguaParaGap(0), 0);
});

test('país sugerido pelo km da rota', () => {
  assert.equal(paisNoKm(dados.perfil, 100), 'Brasil');
  assert.equal(paisNoKm(dados.perfil, 9725), 'Bolívia'); // La Paz
  assert.equal(paisNoKm(dados.perfil, 10407), 'Peru'); // Cusco
  assert.equal(paisNoKm(dados.perfil, 17908), 'Argentina'); // Ushuaia
  assert.equal(paisNoKm(dados.perfil, 23052), 'Paraguai'); // Ciudad del Este
});
