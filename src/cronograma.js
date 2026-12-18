// Cronograma vivo: dias parados editáveis por parada + folga até Ushuaia.
//
// O cálculo de datas em si continua em src/app.html (computeSchedule, script
// clássico que não importa módulos); `calcularCronograma` aqui é o espelho
// testável do mesmo algoritmo — os testes prendem os dois nos mesmos números
// conhecidos (saída 20/01/2027, 60 km/dia → Ushuaia em 14/03/2028, 597 dias).
// A tela usa as datas reais do app via ponte window.__rota.cronograma() e
// cruza com o progresso real do Diário usando `avaliarFolga`.
//
// Dias parados editados ficam em cfg.paradas = { idDaParada: dias } dentro do
// mesmo cfg-viagem-v1 (e portanto no backup v2, campo opcional). Sem edição,
// o comportamento é o de sempre: no máximo 1 dia nas paradas principais.

export const KM_USHUAIA_PADRAO = 17908.1;
// Limite seguro da Patagônia: Torres del Paine é época boa até março e
// Ushuaia até abril (dados de épocas da rota). Chegar a Ushuaia depois do
// começo de abril de 2028 empurra Paine/Ushuaia para o outono/inverno.
// Pelo plano (14/03/2028) sobram ~3 semanas até aqui.
export const LIMITE_SEGURO_USHUAIA = '2028-04-05';

const DIA = 86400000;
export const parseISO = t => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null;
};
export const isoDe = ms => new Date(ms).toISOString().slice(0, 10);
export const somaDias = (iso, n) => isoDe(parseISO(iso) + n * DIA);
export const difDiasISO = (a, b) => Math.round((parseISO(b) - parseISO(a)) / DIA);

// Dias parados editados de uma parada (null = sem edição, vale o padrão).
export function diasEditados(cfg, id) {
  const v = cfg?.paradas?.[id];
  return Number.isFinite(v) ? Math.max(0, Math.min(60, Math.round(v))) : null;
}

// Dias parados de uma parada no cronograma. Espelho do restOf do app.html.
export function diasParadosDe(s, cfg) {
  const editado = diasEditados(cfg, s.id);
  if (editado != null && !s.opcional) return editado;
  if (s.lateral || s.opcional) return Math.round((s.dias || 0) * 0.6);
  if (cfg.stay === 'none') return 0;
  return (s.dias || 0) >= (cfg.stay === 'all' ? 1 : 2) ? 1 : 0;
}

// Dias que um bate-volta (lateral) soma ao cronograma. Editado manda exato;
// sem edição, vale o maior entre os dias sugeridos e o tempo de pedalar.
export function diasLateralDe(s, cfg) {
  const editado = diasEditados(cfg, s.id);
  if (editado != null && !s.opcional) return editado;
  return Math.max(diasParadosDe(s, cfg), Math.ceil((s.km_extra || 0) / cfg.pace));
}

// Espelho testável do computeSchedule do app.html.
// stops/etapas: dados/rota.json. cfg: { start, pace, stay, paradas? }.
// Devolve { at: {id: diaOffset}, total, ride, rest, boat, dataDe(id) }.
export function calcularCronograma(stops, etapas, cfg) {
  const etapaPara = Object.fromEntries(etapas.map(e => [e.para, e]));
  const pace = cfg.pace || 60;
  let day = 0, acc = 0, ride = 0, rest = 0, boat = 0;
  const at = {};
  const close = () => {
    if (acc <= 0) return;
    const rd = Math.max(1, Math.ceil(acc / pace - 0.1));
    day += rd; ride += rd; acc = 0;
  };
  for (const s of stops) {
    if (s.opcional) { at[s.id] = at[s.de] != null ? at[s.de] : day; continue; }
    if (s.lateral) {
      close();
      const add = diasLateralDe(s, cfg);
      at[s.id] = day;
      day += add; rest += add;
      continue;
    }
    const e = etapaPara[s.id];
    if (e) {
      if (e.barco) { close(); day += e.barco.dias; boat += e.barco.dias; }
      acc += e.km + (e.subida || 0) / 100;
    }
    at[s.id] = day + (acc > 0 ? Math.max(1, Math.ceil(acc / pace - 0.1)) : 0);
    const r = diasParadosDe(s, cfg);
    if (r > 0) { close(); day += r; rest += r; }
  }
  close();
  const day0 = parseISO(cfg.start) ?? parseISO('2027-01-20');
  return {
    at, total: day, ride, rest, boat,
    dataDe: id => (at[id] == null ? null : isoDe(day0 + at[id] * DIA)),
    dataDoDia: n => isoDe(day0 + n * DIA),
  };
}

// Dia (offset desde a saída) em que o plano passa por um km da rota,
// interpolando entre as paradas na rota. paradas: [{id, km}] em ordem.
export function diaPlanejadoDoKm(paradas, at, km) {
  if (!paradas.length) return 0;
  if (km <= paradas[0].km) return at[paradas[0].id] || 0;
  for (let i = 1; i < paradas.length; i++) {
    const a = paradas[i - 1], b = paradas[i];
    if (km <= b.km) {
      const da = at[a.id] || 0, db = at[b.id] ?? da;
      if (b.km === a.km) return db;
      return da + (db - da) * (km - a.km) / (b.km - a.km);
    }
  }
  return at[paradas[paradas.length - 1].id] || 0;
}

// Folga até Ushuaia cruzando plano x progresso real.
//
// Entrada:
//   plano: { saidaISO, dataUshuaiaISO, kmUshuaia, diaDoKm(km) -> offset }
//          (diaDoKm vem do cronograma atual, já com dias editados)
//   real:  null, ou { km, dataReferenciaISO, diasDecorridos, ritmoKmDia?,
//                      fonte } — km é a posição estimada na rota (Diário,
//          GPS/km manual da tela Hoje ou última parada visitada) e
//          diasDecorridos conta da saída real até a data de referência.
//   hojeISO, limiteISO (padrão LIMITE_SEGURO_USHUAIA)
//
// Sem dados reais devolve só o plano de referência (nada inventado):
//   { temReal:false, plano:{...}, folgaLimiteDias, semaforo, explicacao }
// Com dados reais acrescenta projeções no ritmo real e no ritmo do plano,
// folga/atraso vs plano e vs limite seguro, e o semáforo:
//   verde   — projeção (ritmo real) chega com 14+ dias de folga do limite
//   amarelo — chega, mas com menos de 14 dias de folga do limite
//   vermelho— projeção passa do limite seguro
export function avaliarFolga({ plano, real = null, hojeISO, limiteISO = LIMITE_SEGURO_USHUAIA }) {
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const fmt = iso => `${+iso.slice(8, 10)} ${MESES[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;
  const folgaPlanoLimite = difDiasISO(plano.dataUshuaiaISO, limiteISO);
  const base = {
    limiteISO,
    plano: { dataUshuaiaISO: plano.dataUshuaiaISO, kmUshuaia: plano.kmUshuaia, folgaLimiteDias: folgaPlanoLimite },
  };
  const semaforoDe = folgaLimite => (folgaLimite < 0 ? 'vermelho' : folgaLimite < 14 ? 'amarelo' : 'verde');

  if (!real || !(real.km > 0) || !(real.diasDecorridos > 0)) {
    return {
      ...base,
      temReal: false,
      semaforo: semaforoDe(folgaPlanoLimite),
      explicacao: folgaPlanoLimite >= 0
        ? `Pelo plano, Ushuaia em ${fmt(plano.dataUshuaiaISO)}: ${folgaPlanoLimite} dias antes do limite seguro. Registre dias no Diário (ou informe o km na tela Hoje) para ver a folga no seu ritmo real.`
        : `Pelo plano atual, Ushuaia cai depois do limite seguro (${fmt(limiteISO)}). Vale rever ritmo ou dias parados antes da Patagônia.`,
    };
  }

  const km = Math.min(real.km, plano.kmUshuaia);
  const faltamKm = Math.max(0, plano.kmUshuaia - km);
  const ritmoReal = real.ritmoKmDia > 0 ? real.ritmoKmDia : km / real.diasDecorridos;
  const refISO = real.dataReferenciaISO || hojeISO;

  // Chegada projetada mantendo o ritmo real (km por dia corrido, com descansos).
  const diasNoRitmoReal = ritmoReal > 0 ? Math.ceil(faltamKm / ritmoReal) : null;
  const dataRitmoRealISO = diasNoRitmoReal == null ? null : somaDias(refISO, diasNoRitmoReal);

  // Chegada se, daqui em diante, seguir o ritmo/descansos do plano.
  const diasRestantesPlano = Math.max(0, Math.round(plano.diaDoKm(plano.kmUshuaia) - plano.diaDoKm(km)));
  const dataRitmoPlanoISO = somaDias(refISO, diasRestantesPlano);

  // Folga vs plano: em que dia do plano você estaria neste km, menos os dias
  // que realmente levou. Positivo = adiantado; negativo = atrasado.
  const folgaPlanoDias = Math.round(plano.diaDoKm(km) - real.diasDecorridos);
  const folgaLimiteDias = dataRitmoRealISO ? difDiasISO(dataRitmoRealISO, limiteISO) : null;
  const semaforo = semaforoDe(folgaLimiteDias ?? folgaPlanoLimite);

  let explicacao;
  if (faltamKm === 0) explicacao = 'Você já passou do km de Ushuaia na rota. A Patagônia ficou para trás no tempo certo.';
  else if (semaforo === 'verde') explicacao = `No seu ritmo, Ushuaia em ${fmt(dataRitmoRealISO)}: ${folgaLimiteDias} dias de folga até o limite seguro. Dá para aproveitar sem pressa.`;
  else if (semaforo === 'amarelo') explicacao = `No seu ritmo, Ushuaia em ${fmt(dataRitmoRealISO)}: só ${folgaLimiteDias} ${folgaLimiteDias === 1 ? 'dia' : 'dias'} de folga até o limite seguro. Evite paradas longas daqui em diante.`;
  else explicacao = `No seu ritmo, Ushuaia só em ${fmt(dataRitmoRealISO)}, depois do limite seguro (${fmt(limiteISO)}): Paine e Terra do Fogo entram no outono/inverno. Vale apertar o ritmo ou cortar dias parados.`;

  return {
    ...base,
    temReal: true,
    kmReal: km,
    faltamKm,
    ritmoRealKmDia: ritmoReal,
    diasDecorridos: real.diasDecorridos,
    fonte: real.fonte || null,
    dataReferenciaISO: refISO,
    dataRitmoRealISO,
    dataRitmoPlanoISO,
    folgaPlanoDias,
    folgaLimiteDias,
    semaforo,
    explicacao,
  };
}
