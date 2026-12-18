import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  calcularCronograma, diasParadosDe, diaPlanejadoDoKm, avaliarFolga, somaDias,
} from '../src/cronograma.js';

const D = JSON.parse(readFileSync(new URL('../dados/rota.json', import.meta.url), 'utf8'));
const CFG = { start: '2027-01-20', pace: 60, stay: 'main' };
const onroute = D.stops.filter(s => !s.lateral);

function planoDe(cfg) {
  const sch = calcularCronograma(D.stops, D.etapas, cfg);
  return {
    sch,
    plano: {
      dataUshuaiaISO: sch.dataDe('ushuaia'),
      kmUshuaia: D.stops.find(s => s.id === 'ushuaia').km,
      diaDoKm: km => diaPlanejadoDoKm(onroute, sch.at, km),
    },
  };
}

test('cronograma padrão: Ushuaia em 14/03/2028 e 597 dias (igual ao app)', () => {
  const { sch } = planoDe(CFG);
  assert.equal(sch.total, 597);
  assert.equal(sch.dataDe('ushuaia'), '2028-03-14');
  assert.equal(sch.dataDe('paine'), '2028-02-23');
  assert.equal(sch.dataDe('lencois-ma'), '2027-04-05');
});

test('dias parados editados deslocam as datas e as épocas', () => {
  const cusco = D.stops.find(s => s.id === 'cusco');
  assert.equal(diasParadosDe(cusco, CFG), 1); // padrão: máx. 1 nas principais
  assert.equal(diasParadosDe(cusco, { ...CFG, paradas: { cusco: 6 } }), 6);

  const editado = calcularCronograma(D.stops, D.etapas, { ...CFG, paradas: { cusco: 6 } });
  assert.equal(editado.dataDe('ushuaia'), '2028-03-19'); // +5 dias
  assert.equal(editado.total, 602);

  const semParar = calcularCronograma(D.stops, D.etapas, { ...CFG, paradas: { salvador: 0, cusco: 0 } });
  assert.equal(semParar.dataDe('ushuaia'), '2028-03-11'); // −2 dias parados e −1 de arredondamento dos trechos

  // bate-volta editado manda exato; opcional continua fora do cronograma
  const machu = D.stops.find(s => s.id === 'machu-picchu');
  assert.equal(diasParadosDe(machu, { ...CFG, paradas: { 'machu-picchu': 0 } }), 0);
  const death = D.stops.find(s => s.id === 'death-road');
  assert.equal(diasParadosDe(death, { ...CFG, paradas: { 'death-road': 9 } }), Math.round(death.dias * 0.6));
});

test('folga sem dados reais: só o plano de referência, sem inventar progresso', () => {
  const { plano } = planoDe(CFG);
  const f = avaliarFolga({ plano, real: null, hojeISO: '2026-12-18' });
  assert.equal(f.temReal, false);
  assert.equal(f.semaforo, 'verde');
  assert.equal(f.plano.dataUshuaiaISO, '2028-03-14');
  assert.equal(f.plano.folgaLimiteDias, 22); // ~3 semanas até 05/04/2028
  assert.equal(f.dataRitmoRealISO, undefined);
});

test('folga adiantado: ritmo real projeta Ushuaia antes do plano', () => {
  const { plano } = planoDe(CFG);
  const km = 6000;
  const diasDecorridos = Math.round(plano.diaDoKm(km)) - 20; // 20 dias à frente
  const f = avaliarFolga({
    plano,
    real: { km, diasDecorridos, dataReferenciaISO: somaDias(CFG.start, diasDecorridos), fonte: 'teste' },
    hojeISO: somaDias(CFG.start, diasDecorridos),
  });
  assert.equal(f.temReal, true);
  assert.equal(f.folgaPlanoDias, 20);
  assert.equal(f.semaforo, 'verde');
  assert.ok(f.dataRitmoRealISO < f.plano.dataUshuaiaISO);
  assert.ok(f.folgaLimiteDias > 22);
});

test('folga atrasado: 60 dias atrás empurra a Patagônia para o inverno (vermelho)', () => {
  const { plano } = planoDe(CFG);
  const km = 6000;
  const diasDecorridos = Math.round(plano.diaDoKm(km)) + 60;
  const f = avaliarFolga({
    plano,
    real: { km, diasDecorridos, dataReferenciaISO: somaDias(CFG.start, diasDecorridos), fonte: 'teste' },
    hojeISO: somaDias(CFG.start, diasDecorridos),
  });
  assert.equal(f.folgaPlanoDias, -60);
  assert.equal(f.semaforo, 'vermelho');
  assert.ok(f.folgaLimiteDias < 0);
  assert.ok(f.dataRitmoRealISO > f.limiteISO);
  // voltando ao ritmo do plano daqui em diante, ainda chega depois do plano
  assert.ok(f.dataRitmoPlanoISO > f.plano.dataUshuaiaISO);
});

test('folga apertada: menos de 14 dias até o limite é amarelo', () => {
  const { plano } = planoDe(CFG);
  const f = avaliarFolga({
    plano,
    real: { km: 17000, diasDecorridos: 400, ritmoKmDia: 24, dataReferenciaISO: '2028-02-20', fonte: 'teste' },
    hojeISO: '2028-02-20',
  });
  assert.equal(f.semaforo, 'amarelo');
  assert.ok(f.folgaLimiteDias >= 0 && f.folgaLimiteDias < 14);
});

test('dias editados a mais comem a folga do plano', () => {
  const { plano } = planoDe({ ...CFG, paradas: { cusco: 31 } }); // +30 dias
  const f = avaliarFolga({ plano, real: null, hojeISO: '2026-12-18' });
  assert.equal(f.plano.dataUshuaiaISO, '2028-04-13');
  assert.equal(f.plano.folgaLimiteDias, -8);
  assert.equal(f.semaforo, 'vermelho');
});
