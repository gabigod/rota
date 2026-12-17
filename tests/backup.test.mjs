import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerBackupTexto, montarBackupV2, aplicarEstadoDiario, aplicarVisitados } from '../src/backup.js';

const estado = {
  v: 1,
  cfg: { inicio: '2027-01-20', metaKm: 26545, diasPlanejados: 597, taxas: { ARS: 0.004 } },
  dias: [{ id: 'd1', data: '2027-01-20', km: 60, min: 240 }],
  gastos: [{ id: 'g1', data: '2027-01-20', valor: 50, moeda: 'BRL', brl: 50, cat: 'Comida' }],
  pecas: [{ id: 'p1', nome: 'Corrente', odo: 0, vida: 3000 }],
  checklist: [{ id: 'c1', texto: 'Passaporte', feito: true }],
};
const tracks = { d1: [[-13.5, -42.4, 800, 0], [-13.4, -42.2, 600, 38]] };

test('backup v2: monta e relê com rota + diário', () => {
  const env = montarBackupV2({ visitados: ['tanque-novo', 'paramirim'], cfgRota: { start: '2027-01-20', pace: 60, stay: 'main' }, estado, tracks });
  const lido = lerBackupTexto(JSON.stringify(env));
  assert.equal(lido.tipo, 'v2');
  assert.deepEqual(lido.rota.visitados, ['tanque-novo', 'paramirim']);
  assert.equal(lido.resumo.dias, 1);
  assert.equal(lido.resumo.visitados, 2);
  assert.deepEqual(lido.tracks, tracks);
});

test('backup v1 do diário standalone continua importando', () => {
  const v1 = { app: 'diario-da-viagem', v: 1, exportadoEm: '2027-02-01T00:00:00Z', estado, tracks };
  const lido = lerBackupTexto(JSON.stringify(v1));
  assert.equal(lido.tipo, 'v1');
  assert.equal(lido.rota, null);
  assert.equal(lido.estado.dias[0].id, 'd1');
});

test('validação rejeita arquivo errado e esquema quebrado antes de gravar', () => {
  assert.throws(() => lerBackupTexto('não é json'), /não é um backup válido/);
  assert.throws(() => lerBackupTexto('{"app":"outro"}'), /não é um backup/);
  assert.throws(() => lerBackupTexto(JSON.stringify({ app: 'rotas-de-bike', v: 2, rota: { visitados: [42] }, diario: { estado, tracks } })), /visitadas inválida/);
  assert.throws(() => lerBackupTexto(JSON.stringify({ app: 'diario-da-viagem', v: 1, estado: { cfg: {}, dias: [{ data: 'ontem' }] } })), /sem id|sem data/);
  assert.throws(() => lerBackupTexto(JSON.stringify({ app: 'diario-da-viagem', v: 1, estado, tracks: { d1: [['x', 1]] } })), /trilha inválido/);
});

test('mesclar junta por id e mantém a configuração atual', () => {
  const atual = { ...estado, dias: [{ id: 'd0', data: '2027-01-19', km: 10 }], cfg: { ...estado.cfg, metaKm: 11111 } };
  const novo = aplicarEstadoDiario(atual, estado, 'mesclar', estado);
  assert.deepEqual(novo.dias.map(d => d.id).sort(), ['d0', 'd1']);
  assert.equal(novo.cfg.metaKm, 11111);
  assert.equal(novo.checklist.length, 1);
});

test('substituir troca tudo e preenche padrões que faltam', () => {
  const padrao = { v: 1, cfg: { inicio: '2027-01-20', metaKm: 26545, diasPlanejados: 597, taxas: {} }, dias: [], gastos: [], pecas: [], checklist: [] };
  const importado = { cfg: { inicio: '2027-03-01' }, dias: estado.dias };
  const novo = aplicarEstadoDiario(estado, importado, 'substituir', padrao);
  assert.equal(novo.cfg.inicio, '2027-03-01');
  assert.equal(novo.cfg.metaKm, 26545);
  assert.deepEqual(novo.gastos, []);
  assert.deepEqual(novo.checklist, []);
});

test('visitados: mesclar é união, substituir é o do backup', () => {
  assert.deepEqual(aplicarVisitados(['a', 'b'], ['b', 'c'], 'mesclar').sort(), ['a', 'b', 'c']);
  assert.deepEqual(aplicarVisitados(['a', 'b'], ['c'], 'substituir'), ['c']);
});
