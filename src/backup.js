// Backup único do app unificado (v2) + leitura do backup antigo do Diário (v1).
// Funções puras: validar tudo ANTES de gravar qualquer coisa.
//
// v2: { app: 'rotas-de-bike', v: 2, exportadoEm,
//       rota:   { visitados: [id...], cfg: {start, pace, stay, rest, paradas?} },
//       diario: { estado: {..., fronteiras?, reservas?}, tracks: {...} } }
// v1: { app: 'diario-da-viagem', v: 1, exportadoEm, estado, tracks }
//
// Campos novos (cfg.paradas = dias parados editados por parada;
// estado.fronteiras = entradas em países; estado.reservas = reservas
// feitas) são opcionais: backup antigo sem eles importa igual, e backup
// novo aberto num app antigo só ignora o que não conhece.

const ehObj = x => x != null && typeof x === 'object' && !Array.isArray(x);
const ehNum = x => typeof x === 'number' && Number.isFinite(x);
const ehData = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const ehId = x => typeof x === 'string' && x.length > 0 && x.length <= 200;

function validarRegistro(r, tipo) {
  if (!ehObj(r) || !ehId(r.id)) throw new Error(`Backup inválido: um registro de ${tipo} está sem id.`);
  if (tipo !== 'pecas' && !ehData(r.data)) throw new Error(`Backup inválido: um registro de ${tipo} está sem data válida.`);
  for (const k of ['km', 'min', 'subida', 'vmax', 'valor', 'brl', 'odo', 'vida']) {
    if (r[k] != null && !ehNum(r[k])) throw new Error(`Backup inválido: campo "${k}" de ${tipo} não é número.`);
  }
}

export function validarEstadoDiario(estado) {
  if (!ehObj(estado)) throw new Error('Backup inválido: falta o estado do diário.');
  if (!ehObj(estado.cfg)) throw new Error('Backup inválido: falta a configuração do diário.');
  for (const k of ['dias', 'gastos', 'pecas']) {
    if (estado[k] != null && !Array.isArray(estado[k])) throw new Error(`Backup inválido: "${k}" não é uma lista.`);
    for (const r of estado[k] || []) validarRegistro(r, k);
  }
  if (estado.checklist != null) {
    if (!Array.isArray(estado.checklist)) throw new Error('Backup inválido: "checklist" não é uma lista.');
    for (const r of estado.checklist) {
      if (!ehObj(r) || !ehId(r.id) || typeof r.texto !== 'string') throw new Error('Backup inválido: item da checklist sem id ou texto.');
    }
  }
  const c = estado.cfg;
  if (c.inicio != null && !ehData(c.inicio)) throw new Error('Backup inválido: data de saída do diário inválida.');
  for (const k of ['metaKm', 'diasPlanejados', 'odometro']) {
    if (c[k] != null && !ehNum(c[k])) throw new Error(`Backup inválido: "${k}" do diário não é número.`);
  }
  if (c.taxas != null && !ehObj(c.taxas)) throw new Error('Backup inválido: cotações do diário inválidas.');
  // campos novos opcionais: fronteiras (entradas em países) e reservas
  if (estado.fronteiras != null) {
    if (!Array.isArray(estado.fronteiras)) throw new Error('Backup inválido: "fronteiras" não é uma lista.');
    for (const r of estado.fronteiras) {
      if (!ehObj(r) || !ehId(r.id) || typeof r.pais !== 'string' || !ehData(r.data)) {
        throw new Error('Backup inválido: uma entrada de fronteira está sem país ou data válida.');
      }
      if (r.dias != null && !(ehNum(r.dias) && r.dias > 0 && r.dias <= 366)) throw new Error('Backup inválido: dias de permanência inválidos.');
      if (r.saida != null && !ehData(r.saida)) throw new Error('Backup inválido: data de saída de país inválida.');
    }
  }
  if (estado.reservas != null) {
    if (!Array.isArray(estado.reservas)) throw new Error('Backup inválido: "reservas" não é uma lista.');
    for (const r of estado.reservas) {
      if (!ehObj(r) || !ehId(r.id)) throw new Error('Backup inválido: uma reserva está sem id.');
      if (r.feito != null && typeof r.feito !== 'boolean') throw new Error('Backup inválido: estado de reserva inválido.');
    }
  }
  return estado;
}

export function validarTracks(tracks) {
  if (tracks == null) return {};
  if (!ehObj(tracks)) throw new Error('Backup inválido: trilhas inválidas.');
  for (const [id, pts] of Object.entries(tracks)) {
    if (!Array.isArray(pts)) throw new Error('Backup inválido: uma trilha não é uma lista de pontos.');
    for (const p of pts) {
      if (!Array.isArray(p) || p.length < 2 || !ehNum(p[0]) || !ehNum(p[1])) {
        throw new Error(`Backup inválido: ponto de trilha inválido (dia ${id}).`);
      }
    }
  }
  return tracks;
}

export function validarRota(rota) {
  if (!ehObj(rota)) throw new Error('Backup inválido: falta a parte da rota.');
  if (rota.visitados != null) {
    if (!Array.isArray(rota.visitados) || !rota.visitados.every(ehId)) {
      throw new Error('Backup inválido: lista de paradas visitadas inválida.');
    }
  }
  if (rota.cfg != null) {
    if (!ehObj(rota.cfg)) throw new Error('Backup inválido: configuração da rota inválida.');
    const c = rota.cfg;
    if (c.start != null && !ehData(c.start)) throw new Error('Backup inválido: data de saída da rota inválida.');
    if (c.pace != null && !(ehNum(c.pace) && c.pace >= 20 && c.pace <= 200)) throw new Error('Backup inválido: ritmo da rota inválido.');
    if (c.stay != null && !['main', 'all', 'none'].includes(c.stay)) throw new Error('Backup inválido: dias parados da rota inválidos.');
    if (c.paradas != null) {
      if (!ehObj(c.paradas)) throw new Error('Backup inválido: dias parados editados inválidos.');
      for (const [id, dias] of Object.entries(c.paradas)) {
        if (!ehId(id) || !(ehNum(dias) && dias >= 0 && dias <= 60)) {
          throw new Error('Backup inválido: dias parados editados inválidos.');
        }
      }
    }
  }
  return rota;
}

// Lê e valida o texto de um backup (v2 unificado ou v1 do diário standalone).
// Devolve { tipo, exportadoEm, rota|null, estado, tracks, resumo } ou lança Error
// com mensagem pronta para mostrar. Nada é gravado aqui.
export function lerBackupTexto(texto) {
  let j;
  try { j = JSON.parse(texto); } catch { throw new Error('Esse arquivo não é um backup válido (não é JSON).'); }
  if (!ehObj(j)) throw new Error('Esse arquivo não é um backup válido.');
  if (j.app === 'rotas-de-bike') {
    if (j.v !== 2) throw new Error(`Backup da versão ${j.v} do app: atualize o app para restaurar.`);
    if (!ehObj(j.diario)) throw new Error('Backup inválido: falta a parte do diário.');
    const rota = validarRota(j.rota || {});
    const estado = validarEstadoDiario(j.diario.estado);
    const tracks = validarTracks(j.diario.tracks);
    return { tipo: 'v2', exportadoEm: j.exportadoEm || null, rota, estado, tracks, resumo: resumir(rota, estado) };
  }
  if (j.app === 'diario-da-viagem') {
    const estado = validarEstadoDiario(j.estado);
    const tracks = validarTracks(j.tracks);
    return { tipo: 'v1', exportadoEm: j.exportadoEm || null, rota: null, estado, tracks, resumo: resumir(null, estado) };
  }
  throw new Error('Esse arquivo não é um backup do Rotas de Bike nem do Diário da Viagem.');
}

function resumir(rota, estado) {
  return {
    visitados: rota?.visitados?.length ?? null,
    dias: estado.dias?.length || 0,
    gastos: estado.gastos?.length || 0,
    pecas: estado.pecas?.length || 0,
    checklist: estado.checklist?.length || 0,
    fronteiras: estado.fronteiras?.length || 0,
    paradasEditadas: rota?.cfg?.paradas ? Object.keys(rota.cfg.paradas).length : 0,
  };
}

// Monta o envelope v2 (objeto; quem chama serializa).
export function montarBackupV2({ visitados, cfgRota, estado, tracks, exportadoEm }) {
  return {
    app: 'rotas-de-bike',
    v: 2,
    exportadoEm: exportadoEm || new Date().toISOString(),
    rota: { visitados: [...(visitados || [])], cfg: cfgRota || {} },
    diario: { estado, tracks: tracks || {} },
  };
}

// Junta duas listas de registros por id (o do backup ganha em caso de empate).
export function mesclarListas(atual, novos) {
  const saida = [...(atual || [])];
  const pos = new Map(saida.map((x, i) => [x.id, i]));
  for (const n of novos || []) {
    if (pos.has(n.id)) saida[pos.get(n.id)] = n;
    else { pos.set(n.id, saida.length); saida.push(n); }
  }
  return saida;
}

// Estado do diário depois de importar: 'mesclar' junta por id e mantém a
// configuração atual; 'substituir' troca tudo pelo backup (com os padrões
// preenchendo o que faltar). Puro: devolve um objeto novo.
export function aplicarEstadoDiario(atual, importado, modo, padrao) {
  if (modo === 'substituir') {
    return {
      ...padrao, ...importado,
      cfg: { ...padrao.cfg, ...importado.cfg },
      dias: importado.dias || [], gastos: importado.gastos || [],
      pecas: importado.pecas || [], checklist: importado.checklist || [],
      fronteiras: importado.fronteiras || [], reservas: importado.reservas || [],
    };
  }
  return {
    ...atual,
    cfg: { ...atual.cfg, taxas: { ...(importado.cfg?.taxas || {}), ...(atual.cfg.taxas || {}) } },
    dias: mesclarListas(atual.dias, importado.dias),
    gastos: mesclarListas(atual.gastos, importado.gastos),
    pecas: mesclarListas(atual.pecas, importado.pecas),
    checklist: mesclarListas(atual.checklist, importado.checklist),
    fronteiras: mesclarListas(atual.fronteiras, importado.fronteiras),
    reservas: mesclarListas(atual.reservas, importado.reservas),
  };
}

// Visitados depois de importar: mesclar = união; substituir = o do backup.
export function aplicarVisitados(atual, importados, modo) {
  if (modo === 'substituir') return [...new Set(importados || [])];
  return [...new Set([...(atual || []), ...(importados || [])])];
}
