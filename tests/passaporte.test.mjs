import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dados = JSON.parse(readFileSync(new URL('../dados/rota.json', import.meta.url), 'utf8'));
const byId = Object.fromEntries(dados.stops.map(s => [s.id, s]));

test('pontos de passaporte na rota: os 13 postos aprovados, com posto/espera/classe', () => {
  const esperado = ['salvador', 'aracaju', 'maceio', 'recife', 'joao-pessoa', 'natal',
    'fortaleza', 'parnaiba', 'teresina', 'brasilia', 'barra-garcas', 'cuiaba', 'caceres'];
  const marcados = dados.stops.filter(s => s.passaporte).map(s => s.id);
  assert.deepEqual(marcados.sort(), [...esperado].sort());
  for (const id of esperado) {
    const p = byId[id].passaporte;
    assert.ok(p.posto && p.espera && p.classe, id);
    assert.ok(!byId[id].lateral && !byId[id].opcional, id + ' é parada da rota principal');
  }
  assert.equal(byId['caceres'].passaporte.classe, 'última chance');
  assert.equal(byId['fortaleza'].passaporte.espera, '4 dias');
  assert.equal(byId['joao-pessoa'].passaporte.posto, 'Manaíra Shopping');
});

test('postos perto da rota ficam como desvio na parada âncora, sem traçado inventado', () => {
  const perto = dados.stops.flatMap(s => (s.passaporte_perto || []).map(p => [s.id, p.cidade]));
  assert.deepEqual(perto.sort(), [['joao-pessoa', 'Campina Grande'], ['mateiros', 'Palmas'], ['tibau', 'Mossoró']].sort());
  for (const s of dados.stops) for (const p of s.passaporte_perto || []) {
    assert.ok(p.desvio && p.posto && p.espera && p.classe, p.cidade);
    assert.ok(!('gpx' in p) && !('distancia_desvio' in p), p.cidade + ' sem traçado inventado');
  }
});

test('marcação de passaporte não muda rota, km nem cronograma', () => {
  assert.equal(Math.round(dados.regiao.km), 26545);
  assert.equal(dados.stops.length, 259);
});
