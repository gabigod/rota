import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular } from '../src/diario/stats.js';
import { analisarPontos } from '../src/diario/importers.js';

const base = {
  v: 1,
  cfg: { inicio: '2027-01-20', metaKm: 26545, diasPlanejados: 597, odometro: 0, pais: 'Brasil', taxas: {} },
  dias: [], gastos: [], pecas: [], checklist: [],
};

test('dias contados por data, não por registro', () => {
  const S = {
    ...base,
    dias: [
      { id: 'a', data: '2027-01-20', km: 40, min: 180, subida: 300, pais: 'Brasil', pernoite: 'barraca', clima: 'Chuva' },
      { id: 'b', data: '2027-01-20', km: 25, min: 100, subida: 100, pais: 'Brasil', pernoite: 'barraca', clima: 'Chuva' },
      { id: 'c', data: '2027-01-21', km: 0, min: 0, subida: 0, pais: 'Brasil', pernoite: 'pousada' },
    ],
  };
  const st = calcular(S);
  assert.equal(st.kmTotal, 65);
  assert.equal(st.diasPedalados, 1);
  assert.equal(st.diasDescanso, 1);
  assert.equal(st.diasRegistrados, 2);
  assert.equal(st.kmPorDiaPedalado, 65);
  assert.equal(st.noites.barraca, 1);
  assert.equal(st.noites.pousada, 1);
  assert.equal(st.chuva, 1);
  assert.equal(st.porPais[0].dias, 2);
  assert.equal(st.porPais[0].pedalados, 1);
});

test('importador: pontos GPX/FIT viram km, tempo e subida', () => {
  const t0 = Date.UTC(2027, 0, 20, 12, 0, 0);
  const pts = [];
  for (let i = 0; i <= 100; i++) {
    pts.push({ lat: -13.5484 + i * 0.001, lon: -42.4897, ele: 800 + i * 2, t: t0 + i * 60000 });
  }
  const a = analisarPontos(pts);
  assert.ok(a.km > 10 && a.km < 12, `km=${a.km}`);
  assert.ok(a.min > 90);
  assert.ok(a.subida > 150);
  assert.equal(a.data, '2027-01-20');
  assert.ok(a.trilha.length <= 201);
});
