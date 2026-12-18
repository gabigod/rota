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

test('backup v2 com campos novos: dias editados, fronteiras e reservas', () => {
  const estadoNovo = {
    ...estado,
    fronteiras: [{ id: 'f1', pais: 'Bolívia', data: '2027-07-09', dias: 90 }],
    reservas: [{ id: 'machu-picchu-ingresso', feito: true }],
  };
  const env = montarBackupV2({
    visitados: ['cusco'],
    cfgRota: { start: '2027-01-20', pace: 60, stay: 'main', paradas: { cusco: 6, salvador: 0 } },
    estado: estadoNovo, tracks,
  });
  const lido = lerBackupTexto(JSON.stringify(env));
  assert.deepEqual(lido.rota.cfg.paradas, { cusco: 6, salvador: 0 });
  assert.equal(lido.estado.fronteiras[0].pais, 'Bolívia');
  assert.equal(lido.estado.reservas[0].feito, true);
  assert.equal(lido.resumo.fronteiras, 1);
  assert.equal(lido.resumo.paradasEditadas, 2);
});

test('backup antigo sem campos novos importa igual; mesclar mantém os atuais', () => {
  const env = montarBackupV2({ visitados: [], cfgRota: { start: '2027-01-20', pace: 60, stay: 'main' }, estado, tracks });
  const lido = lerBackupTexto(JSON.stringify(env));
  assert.equal(lido.rota.cfg.paradas, undefined);
  const atual = {
    ...estado,
    fronteiras: [{ id: 'f0', pais: 'Peru', data: '2027-09-02', dias: 90 }],
    reservas: [{ id: 'paine-campings', feito: true }],
  };
  const mesclado = aplicarEstadoDiario(atual, lido.estado, 'mesclar', estado);
  assert.equal(mesclado.fronteiras.length, 1);
  assert.equal(mesclado.reservas.length, 1);
  const substituido = aplicarEstadoDiario(atual, lido.estado, 'substituir', estado);
  assert.deepEqual(substituido.fronteiras, []);
  assert.deepEqual(substituido.reservas, []);
});

test('validação rejeita campos novos quebrados', () => {
  const base = { app: 'rotas-de-bike', v: 2, rota: { visitados: [], cfg: {} }, diario: { estado, tracks } };
  const comParadas = JSON.parse(JSON.stringify(base));
  comParadas.rota.cfg.paradas = { cusco: 'seis' };
  assert.throws(() => lerBackupTexto(JSON.stringify(comParadas)), /dias parados editados inválidos/);
  const comFronteira = JSON.parse(JSON.stringify(base));
  comFronteira.diario.estado = { ...estado, fronteiras: [{ id: 'f1', pais: 'Bolívia', data: 'ontem' }] };
  assert.throws(() => lerBackupTexto(JSON.stringify(comFronteira)), /fronteira/);
  const comReserva = JSON.parse(JSON.stringify(base));
  comReserva.diario.estado = { ...estado, reservas: [{ feito: true }] };
  assert.throws(() => lerBackupTexto(JSON.stringify(comReserva)), /reserva/);
});
