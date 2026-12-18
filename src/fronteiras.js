// Fronteiras, permanência e reservas da volta.
//
// Orientação geral para brasileiro em turismo, conferida para o planejamento:
// RG/CIN físico com menos de 10 anos ou passaporte nos países da rota
// (CNH não serve como documento de viagem); permanência geral de 90 dias,
// prorrogável conforme o país. Regras mudam — conferir perto da viagem.
// Nada aqui inventa exigência: só entra o que é conhecido/esperado, marcado
// como orientação.

import { difDiasISO, somaDias } from './cronograma.js';

export const PAISES_ROTA = ['Bolívia', 'Peru', 'Chile', 'Argentina', 'Uruguai', 'Paraguai'];
export const PERMANENCIA_PADRAO_DIAS = 90;

const DOC = 'RG/CIN físico com menos de 10 anos ou passaporte. CNH não serve.';
const PERM = 'Permanência geral de 90 dias para turismo, prorrogável conforme o país — confira o prazo que carimbarem/registrarem na entrada.';

// Cartões por fronteira, na ordem do trajeto. km = km aproximado da rota onde
// o país muda (pelos trechos de dados/rota.json). `parada` é a primeira parada
// depois da fronteira, para datar pelo cronograma.
export const FRONTEIRAS = [
  { id: 'br-bo', de: 'Brasil', para: 'Bolívia', km: 7586, parada: 'san-matias', trecho: 'Cáceres → San Matías',
    notas: [DOC, 'Guarde o comprovante/registro de entrada: podem pedir na saída e em controles no caminho.',
      'Febre amarela: a Bolívia pode pedir o certificado internacional (CIVP) — leve o seu.', PERM] },
  { id: 'bo-pe', de: 'Bolívia', para: 'Peru', km: 9883, parada: 'puno', trecho: 'Copacabana (Titicaca) → Puno',
    notas: [DOC, 'Guarde o comprovante de entrada (registro migratório): o Peru costuma conferir na saída.', PERM] },
  { id: 'pe-cl', de: 'Peru', para: 'Chile', km: 11347, parada: 'arica', trecho: 'Tacna → Arica',
    notas: [DOC, 'Guarde o comprovante de entrada chileno (PDI): é pedido na saída do Chile.', PERM] },
  { id: 'cl-ar-jama', de: 'Chile', para: 'Argentina', km: 12326, parada: 'jama', trecho: 'San Pedro de Atacama → Paso de Jama (4.200 m)',
    notas: [DOC, 'Seguro saúde/viagem: a Argentina prevê declaração de seguro saúde para entrar; sem seguro, hospital público pode cobrar o atendimento. Leve apólice válida para todo o período.',
      'Fronteira de altitude: chegue aclimatado e com água/comida, pode haver espera.', PERM] },
  { id: 'ar-cl-futaleufu', de: 'Argentina', para: 'Chile', km: 15751, parada: 'futaleufu', trecho: 'Trevelin → Futaleufú (Carretera Austral)',
    notas: [DOC, 'Guarde o comprovante de entrada chileno (PDI) até sair do Chile.', PERM] },
  { id: 'cl-ar-ohiggins', de: 'Chile', para: 'Argentina', km: 16718, parada: 'lago-desierto', trecho: "Villa O'Higgins → barco + trilha → Lago del Desierto",
    notas: [DOC, 'A saída do Chile e a entrada na Argentina são registradas no caminho da travessia (Candelario Mancilla / Lago del Desierto): guarde os comprovantes.',
      'Seguro saúde/viagem válido para a Argentina (declaração prevista; hospital público pode cobrar sem seguro).', PERM] },
  { id: 'ar-cl-castillo', de: 'Argentina', para: 'Chile', km: 17174, parada: 'cerro-castillo-cl', trecho: 'El Calafate → Cerro Castillo (Chile), rumo a Torres del Paine',
    notas: [DOC, 'Guarde o comprovante de entrada chileno (PDI) até sair do Chile.', PERM] },
  { id: 'cl-ar-san-sebastian', de: 'Chile', para: 'Argentina', km: 17612, parada: 'rio-grande', trecho: 'Porvenir / San Sebastián → Río Grande (Terra do Fogo)',
    notas: [DOC, 'Seguro saúde/viagem válido para a Argentina (declaração prevista; hospital público pode cobrar sem seguro).', PERM] },
  { id: 'ar-cl-sombrero', de: 'Argentina', para: 'Chile', km: 18223, parada: 'cerro-sombrero', trecho: 'Ushuaia → Cerro Sombrero (volta pela Terra do Fogo)',
    notas: [DOC, 'Guarde o comprovante de entrada chileno (PDI) até sair do Chile.', PERM] },
  { id: 'cl-ar-gallegos', de: 'Chile', para: 'Argentina', km: 18394, parada: 'rio-gallegos', trecho: 'Punta Delgada → balsa da Primera Angostura → Río Gallegos',
    notas: [DOC, 'Seguro saúde/viagem válido para a Argentina (declaração prevista; hospital público pode cobrar sem seguro).', PERM] },
  { id: 'ar-uy-colonia', de: 'Argentina', para: 'Uruguai', km: 21380, parada: 'colonia', trecho: 'Buenos Aires → Colonia del Sacramento (barco)',
    notas: [DOC, PERM] },
  { id: 'uy-ar-concordia', de: 'Uruguai', para: 'Argentina', km: 22062, parada: 'concordia', trecho: 'Salto → Concordia',
    notas: [DOC, 'Seguro saúde/viagem válido para a Argentina (declaração prevista; hospital público pode cobrar sem seguro).', PERM] },
  { id: 'ar-py-encarnacion', de: 'Argentina', para: 'Paraguai', km: 22765, parada: 'encarnacion', trecho: 'Posadas → Encarnación',
    notas: [DOC, 'Febre amarela: o Paraguai pode pedir o certificado internacional (CIVP) — leve o seu.', PERM] },
  { id: 'py-br-foz', de: 'Paraguai', para: 'Brasil', km: 23053, parada: 'cataratas', trecho: 'Ciudad del Este → Foz do Iguaçu',
    notas: ['Voltando para casa: documento brasileiro em mãos e, se comprou algo no Paraguai, guarde as notas para a alfândega.'] },
];

// Reservas e agendamentos que os dados da rota indicam. `parada` data a
// reserva pelo cronograma; `antecedenciaDias` é a orientação de quando
// reservar em relação à data estimada de chegada (não é regra oficial).
export const RESERVAS = [
  { id: 'capivara-guia', titulo: 'Serra da Capivara — guia obrigatório', parada: 'capivara', antecedenciaDias: 14,
    detalhe: 'Os circuitos são com guia (de carro com o guia ou a pé). Combine o guia antes de chegar a São Raimundo Nonato.' },
  { id: 'confusoes-guia', titulo: 'Serra das Confusões — guia obrigatório (desvio opcional)', parada: 'serra-confusoes', antecedenciaDias: 14, opcional: true,
    detalhe: 'Guia local obrigatório e visita combinada antes na sede do parque em Caracol. Só se fizer o desvio opcional.' },
  { id: 'death-road-tour', titulo: 'Death Road — tour de 1 dia (desvio opcional)', parada: 'death-road', antecedenciaDias: 7, opcional: true,
    detalhe: 'Tour saindo de La Paz com bike da agência e carro de apoio; a bike de viagem fica na cidade. Agende em La Paz, de olho no clima (na chuva fica perigosa).' },
  { id: 'machu-picchu-ingresso', titulo: 'Machu Picchu — ingresso', parada: 'machu-picchu', antecedenciaDias: 90,
    detalhe: 'Há limite diário de visitantes e o ingresso esgota: compre com antecedência, assim que a data estiver firme (orientação: uns 3 meses antes). Trem/hospedagem do Vale Sagrado idem.' },
  { id: 'barco-ohiggins', titulo: "Barco do Lago O'Higgins (Villa O'Higgins → Candelario Mancilla)", parada: 'villa-ohiggins', antecedenciaDias: 30,
    detalhe: 'O barco sai só na temporada, de 1º de novembro a 30 de abril, em poucos dias da semana (em março e abril, só segundas e quintas). Confirme as datas e reserve antes — sem ele, não há caminho para o sul.',
    temporada: { inicioMes: 11, fimMes: 4 } },
  { id: 'paine-campings', titulo: 'Torres del Paine — campings/refúgios do circuito W', parada: 'paine', antecedenciaDias: 150,
    detalhe: 'Os campings precisam de reserva e lotam no verão: reserve com meses de antecedência (orientação: uns 5 meses antes), já com as noites do circuito fechadas.' },
  { id: 'pinguino-rei', titulo: 'Pinguins-rei (Bahía Inútil) — reserva da visita', parada: 'pinguino-rei', antecedenciaDias: 14,
    detalhe: 'A reserva tem limite de pessoas por dia e entrada paga: reserve antes de sair de Porvenir.' },
];

// Permanência de uma entrada registrada. entrada: { pais, data, dias, saida? }
// Devolve dias usados/restantes, data limite e nível de alerta:
//   'ok' (>15 restantes) · 'atencao' (<=15) · 'urgente' (<=5) ·
//   'vencido' (<0) · 'encerrada' (já saiu)
export function permanencia(entrada, hojeISO) {
  const dias = entrada.dias > 0 ? entrada.dias : PERMANENCIA_PADRAO_DIAS;
  const limiteISO = somaDias(entrada.data, dias - 1); // dia da entrada conta como dia 1
  if (entrada.saida) {
    return { dias, limiteISO, usados: difDiasISO(entrada.data, entrada.saida) + 1, restantes: null, nivel: 'encerrada' };
  }
  const usados = difDiasISO(entrada.data, hojeISO) + 1;
  const restantes = dias - usados;
  const nivel = restantes < 0 ? 'vencido' : restantes <= 5 ? 'urgente' : restantes <= 15 ? 'atencao' : 'ok';
  return { dias, limiteISO, usados, restantes, nivel };
}

// Entrada em aberto (sem saída) mais recente, se houver.
export function entradaAberta(fronteiras) {
  const abertas = (fronteiras || []).filter(e => !e.saida);
  return abertas.length ? abertas[abertas.length - 1] : null;
}

// Estado de uma reserva em relação à data estimada do cronograma.
// feito: registro { feito } ou null. Devolve quando reservar e o status:
//   'feito' · 'reservar-agora' (janela abriu) · 'aguardar' · 'sem-data'
export function estadoReserva(reserva, dataEstimadaISO, hojeISO, feito) {
  if (feito?.feito) return { status: 'feito', reservarEmISO: null, foraDeTemporada: false };
  if (!dataEstimadaISO) return { status: 'sem-data', reservarEmISO: null, foraDeTemporada: false };
  const reservarEmISO = somaDias(dataEstimadaISO, -(reserva.antecedenciaDias || 0));
  let foraDeTemporada = false;
  if (reserva.temporada) {
    const mes = +dataEstimadaISO.slice(5, 7);
    const { inicioMes, fimMes } = reserva.temporada;
    foraDeTemporada = inicioMes <= fimMes
      ? (mes < inicioMes || mes > fimMes)
      : (mes < inicioMes && mes > fimMes);
  }
  return {
    status: hojeISO >= reservarEmISO ? 'reservar-agora' : 'aguardar',
    reservarEmISO,
    foraDeTemporada,
  };
}
