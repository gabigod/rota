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

// ---------- dias por estado e país ----------
//
// Atribui cada dia do cronograma ao trecho (uf) onde ele acontece:
// - dias pedalando: o bloco de pedaladas entre paradas é dividido entre os
//   trechos cruzados, proporcional ao esforço (km + subida/100) em cada um,
//   cortando as etapas nas fronteiras pelos km de início de cada trecho;
// - dias parados e bate-voltas: vão para o trecho da parada;
// - dias de barco: vão para o trecho de destino da travessia.
// A soma fecha exatamente com o total do cronograma (597 dias no padrão).
// Os dias por trecho são fracionários por dentro e arredondados para exibição
// pelo maior resto, então a soma dos inteiros exibidos continua sendo o total.

export const paisDoTrecho = sigla =>
  sigla.startsWith('AR') ? 'Argentina'
  : sigla.startsWith('CL') ? 'Chile'
  : sigla === 'PEX' ? 'Peru'
  : sigla === 'BO' ? 'Bolívia'
  : sigla === 'UY' ? 'Uruguai'
  : sigla === 'PY' ? 'Paraguai'
  : 'Brasil';

// UF base agrupando as variantes da rota: BA/BA2/BA3 = BA, PI/PI2 = PI etc.
export const ufBase = sigla => sigla.replace(/\d+$/, '');

function arredondarMaiorResto(itens, total) {
  // itens: [{chave, valor}] -> Map chave -> inteiro, somando `total`.
  const base = itens.map(i => ({ ...i, inteiro: Math.floor(i.valor), resto: i.valor - Math.floor(i.valor) }));
  let faltam = total - base.reduce((a, i) => a + i.inteiro, 0);
  const ordem = [...base].sort((a, b) => b.resto - a.resto);
  for (let k = 0; faltam > 0 && ordem.length; k = (k + 1) % ordem.length) { ordem[k].inteiro++; faltam--; }
  return new Map(base.map(i => [i.chave, i.inteiro]));
}

// stops/etapas/ufs: dados/rota.json. cfg igual ao calcularCronograma.
// Devolve { total, trechos, paises, estadosBR }:
//   trechos: um por uf, na ordem da viagem, com dias/pedalando/parado/barco
//            (inteiros), km, entrada/saida (offsets de dia; saida é o dia
//            seguinte ao último dia no trecho) e datas ISO.
//   paises:  agrupado por país (todas as passagens somadas), com passagens[]
//            (entradas separadas, na ordem) e trechos[].
//   estadosBR: Brasil agrupado por UF base, com trechos[] de cada passagem.
export function diasPorRegiao(stops, etapas, ufs, cfg) {
  const etapaPara = Object.fromEntries(etapas.map(e => [e.para, e]));
  const porId = Object.fromEntries(stops.map(s => [s.id, s]));
  const pace = cfg.pace || 60;
  const day0 = parseISO(cfg.start) ?? parseISO('2027-01-20');
  const seg = new Map(ufs.map((u, i) => [u.sigla, {
    sigla: u.sigla, nome: u.nome, pais: paisDoTrecho(u.sigla), uf: ufBase(u.sigla),
    ordem: i, km: u.km, de: u.de, ate: u.ate,
    pedalando: 0, parado: 0, barco: 0, entrada: null, saida: null,
  }]));
  const tocar = (sigla, tipo, dias, inicio, fim) => {
    const s = seg.get(sigla);
    if (!s || dias <= 0) return;
    s[tipo] += dias;
    if (s.entrada == null || inicio < s.entrada) s.entrada = inicio;
    if (s.saida == null || fim > s.saida) s.saida = fim;
  };
  // Último trecho que já começou naquele km (os de/ate são km inteiros e
  // deixam folgas de 1 km entre trechos vizinhos).
  const trechoDoKm = km => {
    let sigla = ufs[0].sigla;
    for (const u of ufs) { if (km >= u.de) sigla = u.sigla; else break; }
    return sigla;
  };

  let day = 0, acc = 0, pendente = []; // pendente: [{sigla, esforco}]
  const close = () => {
    if (acc <= 0) return;
    const rd = Math.max(1, Math.ceil(acc / pace - 0.1));
    let cursor = day;
    for (const p of pendente) {
      const dias = rd * p.esforco / acc;
      tocar(p.sigla, 'pedalando', dias, cursor, cursor + dias);
      cursor += dias;
    }
    day += rd; acc = 0; pendente = [];
  };
  for (const s of stops) {
    if (s.opcional) continue;
    if (s.lateral) {
      close();
      const add = diasLateralDe(s, cfg);
      tocar(s.uf, 'parado', add, day, day + add);
      day += add;
      continue;
    }
    const e = etapaPara[s.id];
    if (e) {
      if (e.barco) {
        close();
        if (e.barco.dias > 0) tocar(s.uf, 'barco', e.barco.dias, day, day + e.barco.dias);
        day += e.barco.dias;
      }
      const esforco = e.km + (e.subida || 0) / 100;
      const de = porId[e.de];
      if (esforco > 0 && de && s.km > de.km) {
        const cortes = [de.km, ...ufs.map(u => u.de).filter(km => km > de.km && km < s.km), s.km];
        for (let i = 1; i < cortes.length; i++) {
          const a = cortes[i - 1], b = cortes[i];
          pendente.push({ sigla: trechoDoKm((a + b) / 2), esforco: esforco * (b - a) / (s.km - de.km) });
        }
      } else if (esforco > 0) {
        pendente.push({ sigla: s.uf, esforco });
      }
      acc += esforco;
    }
    const r = diasParadosDe(s, cfg);
    if (r > 0) { close(); tocar(s.uf, 'parado', r, day, day + r); day += r; }
  }
  close();
  const total = day;

  const trechos = [...seg.values()].sort((a, b) => a.ordem - b.ordem);
  const inteiros = arredondarMaiorResto(
    trechos.map(t => ({ chave: t.sigla, valor: t.pedalando + t.parado + t.barco })), total);
  for (const t of trechos) {
    t.diasFrac = t.pedalando + t.parado + t.barco;
    t.dias = inteiros.get(t.sigla) ?? 0;
    t.barco = Math.round(t.barco);
    t.pedalando = Math.max(0, Math.min(t.dias - t.barco, Math.round(t.pedalando)));
    t.parado = Math.max(0, t.dias - t.pedalando - t.barco);
    t.entrada = t.entrada == null ? null : Math.floor(t.entrada);
    t.saida = t.saida == null ? null : Math.ceil(t.saida);
    t.dataEntrada = t.entrada == null ? null : isoDe(day0 + t.entrada * DIA);
    t.dataSaida = t.saida == null ? null : isoDe(day0 + t.saida * DIA);
    delete t.de; delete t.ate;
  }

  const agrupar = (lista, chaveDe, nomeDe) => {
    const grupos = new Map();
    for (const t of lista) {
      const chave = chaveDe(t);
      if (!grupos.has(chave)) {
        grupos.set(chave, {
          chave, nome: nomeDe(t), ordem: t.ordem, dias: 0, pedalando: 0, parado: 0,
          barco: 0, km: 0, entrada: t.entrada, saida: t.saida, trechos: [],
        });
      }
      const g = grupos.get(chave);
      g.dias += t.dias; g.pedalando += t.pedalando; g.parado += t.parado;
      g.barco += t.barco; g.km += t.km; g.trechos.push(t);
      if (t.entrada != null && (g.entrada == null || t.entrada < g.entrada)) g.entrada = t.entrada;
      if (t.saida != null && (g.saida == null || t.saida > g.saida)) g.saida = t.saida;
    }
    const out = [...grupos.values()].sort((a, b) => a.ordem - b.ordem);
    for (const g of out) {
      g.dataEntrada = g.entrada == null ? null : isoDe(day0 + g.entrada * DIA);
      g.dataSaida = g.saida == null ? null : isoDe(day0 + g.saida * DIA);
    }
    return out;
  };

  // Passagens: trechos consecutivos do mesmo país viram uma entrada só.
  const passagensDe = pais => {
    const lista = [];
    for (const t of trechos) {
      if (t.pais !== pais) continue;
      const ultima = lista[lista.length - 1];
      const anterior = trechos[t.ordem - 1];
      if (ultima && anterior && anterior.pais === pais) ultima.trechos.push(t);
      else lista.push({ trechos: [t] });
    }
    return lista.map(p => {
      const g = agrupar(p.trechos, () => pais, () => pais)[0];
      return { ...g, nome: p.trechos.length === 1 ? p.trechos[0].nome : pais };
    });
  };

  const paises = agrupar(trechos, t => t.pais, t => t.pais)
    .map(p => ({ ...p, passagens: passagensDe(p.nome) }));
  const estadosBR = agrupar(trechos.filter(t => t.pais === 'Brasil'), t => t.uf,
    t => t.nome.replace(/ \(.*\)$/, ''));
  return { total, trechos, paises, estadosBR };
}
