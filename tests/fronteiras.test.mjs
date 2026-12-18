import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRONTEIRAS, RESERVAS, permanencia, entradaAberta, estadoReserva } from '../src/fronteiras.js';
import { somaDias } from '../src/cronograma.js';

const D = JSON.parse(readFileSync(new URL('../dados/rota.json', import.meta.url), 'utf8'));
const idsParadas = new Set(D.stops.map(s => s.id));

test('cartões de fronteira na ordem do trajeto, com paradas reais', () => {
  const kms = FRONTEIRAS.map(f => f.km);
  assert.deepEqual(kms, [...kms].sort((a, b) => a - b));
  assert.deepEqual(FRONTEIRAS.map(f => f.para),
    ['Bolívia', 'Peru', 'Chile', 'Argentina', 'Chile', 'Argentina', 'Chile', 'Argentina', 'Chile', 'Argentina', 'Uruguai', 'Argentina', 'Paraguai', 'Brasil']);
  for (const f of FRONTEIRAS) {
    assert.ok(idsParadas.has(f.parada), `parada ${f.parada} existe`);
    assert.ok(f.notas.length >= 1);
  }
  // orientações específicas só onde fazem sentido, sem inventar exigência
  const bo = FRONTEIRAS.find(f => f.id === 'br-bo');
  assert.ok(bo.notas.some(n => n.includes('CIVP')));
  assert.ok(bo.notas.some(n => n.includes('CNH não serve')));
  const py = FRONTEIRAS.find(f => f.id === 'ar-py-encarnacion');
  assert.ok(py.notas.some(n => n.includes('CIVP')));
  const ar = FRONTEIRAS.filter(f => f.para === 'Argentina');
  assert.ok(ar.every(f => f.notas.some(n => n.includes('Seguro saúde'))));
  const cl = FRONTEIRAS.filter(f => f.para === 'Chile');
  assert.ok(cl.every(f => f.notas.some(n => n.includes('PDI'))));
});

test('permanência: contagem, limite e alertas de 15 e 5 dias', () => {
  const entrada = { id: 'e1', pais: 'Bolívia', data: '2027-07-09', dias: 90 };
  assert.equal(permanencia(entrada, '2027-07-09').usados, 1);
  assert.equal(permanencia(entrada, '2027-07-09').limiteISO, somaDias('2027-07-09', 89));
  assert.equal(permanencia(entrada, somaDias('2027-07-09', 73)).nivel, 'ok'); // 17 restantes
  const atencao = permanencia(entrada, somaDias('2027-07-09', 74));
  assert.equal(atencao.restantes, 15);
  assert.equal(atencao.nivel, 'atencao');
  const urgente = permanencia(entrada, somaDias('2027-07-09', 84));
  assert.equal(urgente.restantes, 5);
  assert.equal(urgente.nivel, 'urgente');
  const vencido = permanencia(entrada, somaDias('2027-07-09', 90));
  assert.equal(vencido.restantes, -1);
  assert.equal(vencido.nivel, 'vencido');
  // padrão 90 quando não informado; saída encerra a contagem
  assert.equal(permanencia({ pais: 'Peru', data: '2027-01-01' }, '2027-01-01').limiteISO, '2027-03-31');
  const encerrada = permanencia({ ...entrada, saida: '2027-08-01' }, '2027-12-01');
  assert.equal(encerrada.nivel, 'encerrada');
  assert.equal(encerrada.usados, 24);
});

test('entrada aberta é a última sem saída', () => {
  assert.equal(entradaAberta([]), null);
  const lista = [
    { id: '1', pais: 'Bolívia', data: '2027-07-09', dias: 90, saida: '2027-09-01' },
    { id: '2', pais: 'Peru', data: '2027-09-02', dias: 90 },
  ];
  assert.equal(entradaAberta(lista).id, '2');
});

test('reservas: quando reservar em relação à data estimada', () => {
  for (const r of RESERVAS) assert.ok(idsParadas.has(r.parada), `parada ${r.parada} existe`);
  const machu = RESERVAS.find(r => r.id === 'machu-picchu-ingresso');
  const aguardar = estadoReserva(machu, '2027-09-15', '2027-01-01', null);
  assert.equal(aguardar.status, 'aguardar');
  assert.equal(aguardar.reservarEmISO, '2027-06-17'); // 90 dias antes
  assert.equal(estadoReserva(machu, '2027-09-15', '2027-07-01', null).status, 'reservar-agora');
  assert.equal(estadoReserva(machu, '2027-09-15', '2027-07-01', { feito: true }).status, 'feito');
  assert.equal(estadoReserva(machu, null, '2027-07-01', null).status, 'sem-data');

  const barco = RESERVAS.find(r => r.id === 'barco-ohiggins');
  assert.equal(estadoReserva(barco, '2028-02-05', '2027-01-01', null).foraDeTemporada, false);
  assert.equal(estadoReserva(barco, '2028-05-10', '2027-01-01', null).foraDeTemporada, true);
  assert.equal(estadoReserva(barco, '2027-11-01', '2027-01-01', null).foraDeTemporada, false);
  assert.equal(estadoReserva(barco, '2028-04-30', '2027-01-01', null).foraDeTemporada, false);
});
