import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diasPorRegiao, ufBase, paisDoTrecho } from '../src/cronograma.js';

const D = JSON.parse(readFileSync(new URL('../dados/rota.json', import.meta.url), 'utf8'));
const CFG = { start: '2027-01-20', pace: 60, stay: 'main' };
const calc = cfg => diasPorRegiao(D.stops, D.etapas, D.ufs, cfg);

test('dias por país somam o total do cronograma (597 no padrão)', () => {
  const r = calc(CFG);
  assert.equal(r.total, 597);
  assert.equal(r.paises.reduce((a, p) => a + p.dias, 0), 597);
  assert.equal(r.trechos.reduce((a, t) => a + t.dias, 0), 597);
  for (const p of r.paises) {
    assert.equal(p.pedalando + p.parado + p.barco, p.dias, p.nome);
    assert.equal(p.passagens.reduce((a, x) => a + x.dias, 0), p.dias, p.nome);
  }
  const porNome = Object.fromEntries(r.paises.map(p => [p.nome, p]));
  assert.equal(porNome['Bolívia'].dias, 62);
  assert.equal(porNome['Peru'].dias, 35);
  assert.equal(porNome['Paraguai'].dias, 5);
  assert.equal(porNome['Brasil'].passagens.length, 2); // ida e volta
});

test('Argentina e Chile somam todas as passagens', () => {
  const r = calc(CFG);
  const ar = r.paises.find(p => p.nome === 'Argentina');
  const cl = r.paises.find(p => p.nome === 'Chile');
  assert.equal(ar.passagens.length, 5);
  assert.equal(cl.passagens.length, 4);
  assert.equal(ar.dias, 173);
  assert.equal(cl.dias, 61); // +1: pedal Cerro Sombrero -> balsa (40,7 km) agora conta
  // nenhuma passagem no exterior estoura os 90 dias de permanência
  for (const p of r.paises) {
    if (p.nome === 'Brasil') continue;
    for (const x of p.passagens) assert.ok(x.dias <= 90, `${x.nome}: ${x.dias}`);
  }
  // passagens em ordem cronológica, com datas coerentes
  for (const p of r.paises) {
    const entradas = p.passagens.map(x => x.dataEntrada);
    assert.deepEqual(entradas, [...entradas].sort());
    for (const x of p.passagens) assert.ok(x.dataSaida > x.dataEntrada, x.nome);
  }
});

test('estados do Brasil agrupam as variantes da rota (BA/BA2/BA3 etc.)', () => {
  assert.equal(ufBase('BA3'), 'BA');
  assert.equal(ufBase('PI2'), 'PI');
  assert.equal(paisDoTrecho('AR4'), 'Argentina');
  assert.equal(paisDoTrecho('PEX'), 'Peru');
  const r = calc(CFG);
  const ba = r.estadosBR.find(e => e.chave === 'BA');
  assert.deepEqual(ba.trechos.map(t => t.sigla), ['BA', 'BA2', 'BA3']);
  assert.equal(ba.dias, ba.trechos.reduce((a, t) => a + t.dias, 0));
  assert.equal(ba.km, 1013 + 175 + 183);
  const pi = r.estadosBR.find(e => e.chave === 'PI');
  assert.deepEqual(pi.trechos.map(t => t.sigla), ['PI', 'PI2']);
  const go = r.estadosBR.find(e => e.chave === 'GO');
  assert.deepEqual(go.trechos.map(t => t.sigla), ['GO', 'GO2']);
  const brasil = r.paises.find(p => p.nome === 'Brasil');
  assert.equal(r.estadosBR.reduce((a, e) => a + e.dias, 0), brasil.dias);
});

test('dias editados e ritmo diferente recalculam por estado/país', () => {
  const base = calc(CFG);
  const cusco = calc({ ...CFG, paradas: { cusco: 11 } }); // +10 dias no Peru
  assert.equal(cusco.total, base.total + 10);
  const peru = r => r.paises.find(p => p.nome === 'Peru');
  assert.equal(peru(cusco).dias, peru(base).dias + 10);
  assert.equal(peru(cusco).parado, peru(base).parado + 10);
  // países depois do Peru deslocam a entrada em 10 dias
  const chile = r => r.paises.find(p => p.nome === 'Chile');
  assert.equal(chile(cusco).passagens[0].entrada, chile(base).passagens[0].entrada + 10);

  const rapido = calc({ ...CFG, pace: 75 });
  assert.ok(rapido.total < base.total);
  assert.equal(rapido.paises.reduce((a, p) => a + p.dias, 0), rapido.total);
  const ar = r => r.paises.find(p => p.nome === 'Argentina');
  assert.ok(ar(rapido).dias < ar(base).dias);

  const outraSaida = calc({ ...CFG, start: '2027-02-01' });
  assert.equal(outraSaida.total, base.total);
  assert.equal(outraSaida.paises[0].dataEntrada, '2027-02-01');
});
