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

test('apoios: existem, ordenados por km, com tipo e distância', () => {
  assert.ok(dados.apoios.length > 500, `${dados.apoios.length} apoios`);
  for (let i = 1; i < dados.apoios.length; i++) assert.ok(dados.apoios[i].km >= dados.apoios[i - 1].km);
  for (const a of dados.apoios) {
    assert.ok(['cidade', 'vila', 'povoado'].includes(a.tipo), a.nome);
    assert.ok(a.dist <= 5 && a.nome && a.lat && a.lon, a.nome);
  }
  const comodoro = dados.etapas.find(e => e.de === 'comodoro' && e.para === 'trelew');
  assert.ok(comodoro.cidades.some(c => c[0] === 'Garayalde'), 'Garayalde entre Comodoro e Trelew');
  assert.ok(comodoro.gap < 250, `gap Comodoro-Trelew ${comodoro.gap}`);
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
