// Diário da Viagem integrado ao Rotas de Bike.
// Renderiza nas seções Hoje / Diário / Gastos / Mais do app unificado;
// a rota (mapa, paradas, cronograma) conversa com ele via window.__rota.
import * as F from './format.js';
import {
  S, PAISES, FLAG, MOEDA_PAIS, MOEDAS, CATS, PAGS, PERNOITES, CLIMAS, PADRAO_VIAGEM,
  aoMudar, aoErroGravar, erroGravar, carregar, salvarAgora, lerTrilha, salvarDia, apagarDia,
  salvarGasto, apagarGasto, salvarPeca, apagarPeca, salvarChecklistItem, apagarChecklistItem,
  salvarFronteira, apagarFronteira, salvarReserva,
  salvarCfg, salvarTaxa, coletarTracks, marcarBackup, aplicarBackupDiario,
  carregarExemplo, apagarExemplo, temExemplo
} from './store.js';
import { calcular, extras } from './stats.js';
import { lerArquivo } from './importers.js';
import { barras, linha, hbarras, calor, perfil, forma, cartao } from './charts.js';
import { salvarArquivo, nativo, aplicarBarrasSistema } from '../native.js';
import { lerBackupTexto, montarBackupV2, aplicarVisitados } from '../backup.js';
import { pontoNaRota, ateProximaParada, paisNoKm } from '../estrada.js';
import { avaliarFolga, diaPlanejadoDoKm } from '../cronograma.js';
import { FRONTEIRAS, RESERVAS, PAISES_ROTA, PERMANENCIA_PADRAO_DIAS, permanencia, entradaAberta, estadoReserva } from '../fronteiras.js';
import * as MapaOffline from '../mapa-camada.js';
import { FASES_MAPA, faixaKmDaFase, ZOOM_ESSENCIAL, ZOOM_COMPLETO } from '../mapa-offline.js';

const { n0, n1, n2, kmTxt, brl, brl0, dinheiro, dur, hoje, addDias, difDias, semanaDe, mesCurto, mesLongo, dm, dataLonga, diaSemana, num, esc } = F;
const $ = s => document.querySelector(s);
const NOMES_PERNOITE = PERNOITES;
const rota = () => window.__rota || null;

// secao: 'hoje' | 'diario' | 'gastos' | 'mais'  ·  aba (dentro do Diário): painel/dias/graficos
let secao = 'diario', aba = 'painel', filtroCat = 'Todas', st = null, pend = null;
const rolagem = {};

// país sugerido pela posição na rota (km do diário ou última parada visitada)
function kmAtualRota() {
  const r = rota();
  return Math.max(st?.kmTotal || 0, r ? r.ultimoKmVisitado() : 0);
}
function paisSugerido() {
  const r = rota();
  if (r) { const p = paisNoKm(r.dados.perfil, kmAtualRota()); if (p) return p; }
  return S.cfg.pais || 'Brasil';
}

// ---------- utilidades de tela ----------
function aviso(txt) {
  const t = $('#dj-toast'); t.textContent = txt; t.classList.add('on');
  clearTimeout(aviso.t); aviso.t = setTimeout(() => t.classList.remove('on'), 3200);
}
const sheetAberta = () => !$('#dj-sheet').hidden;
function abrirSheet(html) {
  $('#dj-sheet-body').innerHTML = html; $('#dj-sheet').hidden = false;
  $('#dj-sheet .dj-sheet').scrollTop = 0;
}
function fecharSheet() { $('#dj-sheet').hidden = true; $('#dj-sheet-body').innerHTML = ''; pend = null; }
function voltar() { if (sheetAberta()) { fecharSheet(); return true; } return false; }

const tile = (v, l, cls = '') => `<div class="dj-tile ${cls === 'd' ? 'dj-d' : cls}"><div class="dj-v">${v}</div><div class="dj-l">${l}</div></div>`;
const campo = (rot, corpo, dica = '') => `<div class="dj-campo"><label>${rot}</label>${corpo}${dica ? `<small>${dica}</small>` : ''}</div>`;
const opcoes = (lista, atual, rot = x => x) => lista.map(x => { const [v, t] = Array.isArray(x) ? x : [x, rot(x)]; return `<option value="${esc(v)}"${v === atual ? ' selected' : ''}>${esc(t)}</option>`; }).join('');

// ---------- PAINEL ----------
function bannerErro() {
  if (!erroGravar) return '';
  return `<div class="dj-banner dj-banner-erro" role="alert"><span><b>Não consegui gravar no aparelho.</b> O que você registrou pode se perder ao fechar o app. Libere espaço e tente de novo.</span><button class="dj-btn dj-p" data-act="tentar-gravar">Tentar de novo</button></div>`;
}
function bannerBackup() {
  if (!S.dias.length && !S.gastos.length) return '';
  const u = S.cfg.ultimoBackup, dias = u ? Math.floor((Date.now() - new Date(u)) / 86400000) : null;
  if (u && dias <= 7) return '';
  return `<div class="dj-banner"><span>${u ? `Seu último backup foi há ${dias} dias.` : 'Você ainda não fez backup dos dados.'} O backup único guarda rota + diário.</span><button class="dj-btn dj-p" data-act="exp-backup">Salvar</button></div>`;
}

// Progresso conversando com a rota: onde o km do diário cai no mapa.
function cartaoRota() {
  const r = rota(); if (!r) return '';
  const km = kmAtualRota();
  const info = ateProximaParada({ perfil: r.dados.perfil, paradas: r.paradasNaRota, etapas: r.dados.etapas }, km);
  const visitadas = r.visitados().length;
  const perto = info.anterior ? info.anterior.nome : 'Tanque Novo';
  const prox = info.proxima ? `Próxima parada: <b>${esc(info.proxima.nome)}</b> a ${n0(info.kmFaltam)} km.` : 'Você fechou a volta!';
  return `<section class="dj-card dj-card-rota"><h3>Na rota</h3>
    <p style="margin:0">Pelo km registrado, você está perto de <b>${esc(perto)}</b> (km ${n0(km)} de ${n0(r.dados.regiao.km)}). ${prox}</p>
    <p class="dj-nota">${visitadas} ${visitadas === 1 ? 'parada marcada' : 'paradas marcadas'} como visitada${visitadas === 1 ? '' : 's'} no mapa.</p>
    <div class="dj-bts duas" style="margin-top:10px"><button class="dj-btn" data-act="ir-hoje">Tela Hoje (GPS)</button><button class="dj-btn" data-act="ir-rota">Ver no mapa</button></div></section>`;
}
function telaPainel() {
  if (st.vazio) return bannerErro() + cartaoRota() + bannerPermanencia() + cartaoFolgaHTML() + `<div class="dj-vazio"><h2>Sua viagem começa aqui</h2><p>Registre cada dia pedalado e cada gasto. Os números e gráficos se montam sozinhos.${st.faltamParaSair ? ` Faltam <b>${st.faltamParaSair}</b> dias para a saída (${F.dm(S.cfg.inicio)}/${S.cfg.inicio.slice(0, 4)}).` : ''}</p>
    <div class="dj-bts"><button class="dj-btn dj-p" data-act="novo-dia">Registrar um dia</button><button class="dj-btn" data-act="importar">Importar arquivo do BSC200</button><button class="dj-btn" data-act="exemplo">Ver com dados de exemplo</button></div></div>`;
  const ex = temExemplo() ? `<div class="dj-banner"><span>Você está vendo dados de exemplo.</span><button class="dj-btn" data-act="limpar-exemplo">Apagar exemplo</button></div>` : '';
  const dif = st.noPlano, ok = dif >= 0;
  const planoPct = S.cfg.metaKm ? Math.min(100, st.planoHoje / S.cfg.metaKm * 100) : 0;
  let o = bannerErro() + ex + bannerBackup() + cartaoRota() + bannerPermanencia() + cartaoFolgaHTML();
  o += `<div class="dj-hero"><div class="dj-big">${n0(st.kmTotal)}<small>km</small></div>
    <div class="dj-de">de ${n0(S.cfg.metaKm)} km · ${n1(st.pctMeta)}% da volta</div>
    <div class="dj-prog" role="img" aria-label="Progresso"><i style="width:${st.pctMeta}%"></i><b style="left:calc(${planoPct}% - 1px)" title="Onde o plano manda estar hoje"></b></div>
    <div class="dj-leg"><span>0</span><span>a marca preta é o plano de hoje</span><span>${n0(S.cfg.metaKm)}</span></div>
    ${st.comecou ? `<p class="dj-sit ${ok ? 'dj-ok' : 'dj-mal'}">${ok ? `${n0(dif)} km à frente do plano` : `${n0(-dif)} km atrás do plano`}</p>` : ''}</div>`;
  o += `<div class="dj-tiles">${tile(n0(st.diasViagem), 'dias de viagem')}${tile(n0(st.diasPedalados), 'dias pedalando')}${tile(n0(st.diasDescanso), 'dias de descanso')}
    ${tile(n1(st.kmPorDiaPedalado) + '<small> km</small>', 'média por dia pedalado')}${tile(dur(st.minTotal), 'tempo pedalando')}${tile(st.velMedia ? n1(st.velMedia) + '<small> km/h</small>' : '—', 'velocidade média')}
    ${tile(st.velMax ? n1(st.velMax) + '<small> km/h</small>' : '—', 'velocidade máxima')}${tile(n0(st.subidaTotal) + '<small> m</small>', 'subida acumulada')}${tile(n0(st.odometro) + '<small> km</small>', 'odômetro da bike')}</div>`;
  if (st.semRegistro > 0) o += `<p class="dj-nota" style="margin:-4px 4px 12px">${st.semRegistro} ${st.semRegistro === 1 ? 'dia sem registro' : 'dias sem registro'} entre a saída e hoje.</p>`;

  o += `<h2>Gastos</h2><div class="dj-tiles">${tile(brl0(st.totalBRL), 'gasto total', 'd')}${tile(brl(st.gastoPorDia), 'por dia de viagem', 'd')}${tile(brl(st.gastoPorKm), 'por km', 'd')}</div>`;

  if (st.acumulado.length > 1) o += cartao('Km acumulados contra o plano', linha(st.acumulado) + `<div class="dj-chave"><span><i></i>você</span><span><i class="dj-p"></i>plano (${n0(S.cfg.diasPlanejados)} dias)</span></div>`);
  if (st.serieSemanas.length) o += cartao('Km por semana', barras(st.serieSemanas.map(s => ({ v: s.v, x: dm(s.k), t: `Semana de ${dm(s.k)} · ${n0(s.v)} km` })), {}), st.melhorSemana ? `Melhor semana: ${n0(st.melhorSemana.v)} km (a partir de ${dm(st.melhorSemana.k)}).` : '');
  if (st.diasAgg.length) {
    const fim = st.diasAgg.at(-1).data > hoje() ? st.diasAgg.at(-1).data : hoje();
    o += cartao('Calendário de pedaladas', calor(st.diasAgg, st.inicio, fim, { semanaDe, addDias, difDias, dataLonga }), 'Quanto mais escuro, mais km no dia. Contorno = descanso.');
  }
  if (st.previsao) {
    const planoFim = addDias(st.inicio, S.cfg.diasPlanejados - 1), dd = difDias(planoFim, st.previsao.data);
    o += `<section class="dj-card"><h3>Previsão de chegada</h3><div class="dj-rec"><div><span>Ritmo (contando descansos)</span><b>${n1(st.previsao.ritmo)} km/dia</b></div><div><span>Faltam</span><b>${n0(st.previsao.resta)} km</b></div>
      <div><span>Chegada no ritmo atual</span><b>${dataLonga(st.previsao.data)}</b></div><div><span>Chegada pelo plano</span><b>${dataLonga(planoFim)}</b></div>
      <div><span>Diferença</span><b>${dd === 0 ? 'no plano' : dd < 0 ? `${-dd} dias antes` : `${dd} dias depois`}</b></div></div></section>`;
  }
  const rec = [];
  if (st.maiorDia) rec.push(['Maior dia', `${n1(st.maiorDia.km)} km · ${dm(st.maiorDia.data)}`]);
  if (st.maiorSubida && st.maiorSubida.subida > 0) rec.push(['Maior subida', `${n0(st.maiorSubida.subida)} m · ${dm(st.maiorSubida.data)}`]);
  if (st.maiorTempo && st.maiorTempo.min > 0) rec.push(['Mais tempo em cima da bike', `${dur(st.maiorTempo.min)} · ${dm(st.maiorTempo.data)}`]);
  if (st.maiorSeq) rec.push(['Mais dias seguidos pedalando', `${st.maiorSeq} ${st.maiorSeq === 1 ? "dia" : "dias"}`]);
  if (st.chuva) rec.push(['Dias de chuva', String(st.chuva)]);
  if (rec.length) o += `<section class="dj-card"><h3>Recordes</h3><div class="dj-rec">${rec.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div></section>`;
  return o;
}

// ---------- DIAS ----------
function telaDias() {
  const barra = `<div class="dj-bts dj-duas"><button class="dj-btn dj-p" data-act="novo-dia">Novo dia</button><button class="dj-btn" data-act="importar">Importar GPX/FIT</button></div>`;
  if (!S.dias.length) return barra + `<div class="dj-vazio"><p>Nenhum dia registrado ainda.</p></div>`;
  const ord = [...S.dias].sort((a, b) => b.data.localeCompare(a.data));
  let o = barra, mes = null;
  const totMes = new Map();
  for (const d of S.dias) totMes.set(F.mesDe(d.data), (totMes.get(F.mesDe(d.data)) || 0) + (d.km || 0));
  for (const d of ord) {
    const m = F.mesDe(d.data);
    if (m !== mes) { mes = m; o += `<div class="dj-grupo"><span>${esc(mesLongo(m))}</span><span>${n0(totMes.get(m))} km</span></div>`; }
    const descanso = !(d.km > 0);
    const trecho = d.de || d.para ? `${esc(d.de || '?')} → ${esc(d.para || '?')}` : (descanso ? 'Dia de descanso' : 'Pedalada');
    const meta = descanso ? [d.pernoite && NOMES_PERNOITE[d.pernoite], d.clima].filter(Boolean).join(' · ') : [dur(d.min), d.subida ? `↑ ${n0(d.subida)} m` : '', d.clima].filter(x => x && x !== '0 min').join(' · ');
    o += `<button class="dj-linha" data-act="dia" data-id="${esc(d.id)}"><div class="dj-dt"><b>${d.data.slice(8)}</b><span>${diaSemana(d.data)}</span></div>
      <div class="dj-mid"><div class="dj-t1">${trecho}</div><div class="dj-t2">${esc(meta) || '&nbsp;'}</div></div><div class="dj-dir">${descanso ? '—' : n1(d.km)}<small>${descanso ? '' : 'km'}</small></div></button>`;
  }
  return o;
}

async function detalheDia(id) {
  const d = S.dias.find(x => x.id === id); if (!d) return;
  let graf = '';
  if (d.trk) { const t = await lerTrilha(id); if (t) graf = (forma(t) ? `<h3>Trajeto</h3>${forma(t)}` : '') + (perfil(t) ? `<h3 style="margin-top:12px">Altitude</h3>${perfil(t)}` : ''); }
  const descanso = !(d.km > 0);
  abrirSheet(`<h2>${esc(dataLonga(d.data))}</h2>
    <p style="margin:-6px 0 14px;color:var(--muted)">${d.de || d.para ? `${esc(d.de || '?')} → ${esc(d.para || '?')}` : ''} ${d.pais ? FLAG[d.pais] || '' : ''}</p>
    <div class="dj-tiles">${descanso ? tile('Descanso', 'dia') : tile(n1(d.km) + '<small> km</small>', 'distância')}${tile(dur(d.min), 'tempo')}${tile(d.km > 0 && d.min > 0 ? n1(d.km / (d.min / 60)) + '<small> km/h</small>' : '—', 'média')}
    ${tile(d.subida ? n0(d.subida) + '<small> m</small>' : '—', 'subida')}${tile(d.vmax ? n1(d.vmax) + '<small> km/h</small>' : '—', 'máxima')}${tile(d.pernoite ? NOMES_PERNOITE[d.pernoite] : '—', 'dormiu em')}</div>
    ${d.clima ? `<p class="dj-nota" style="margin:0 0 8px">Clima: ${esc(d.clima)}</p>` : ''}${d.nota ? `<section class="dj-card"><p style="margin:0;white-space:pre-wrap">${esc(d.nota)}</p></section>` : ''}
    ${graf ? `<section class="dj-card">${graf}</section>` : ''}${d.arquivo ? `<p class="dj-nota">Importado de ${esc(d.arquivo)}</p>` : ''}
    <div class="dj-acoes"><button class="dj-btn" data-act="editar-dia" data-id="${esc(id)}">Editar</button><button class="dj-btn dj-d" data-act="apagar-dia" data-id="${esc(id)}">Apagar</button><button class="dj-btn dj-tudo" data-act="fechar">Fechar</button></div>`);
}

function formDia(d = {}) {
  const novo = !d.id, min = d.min || 0;
  pend = { base: d, trilha: d._trilha || null };
  abrirSheet(`<h2>${novo ? 'Novo dia' : 'Editar dia'}</h2>
    <form id="dj-f-dia" autocomplete="off"><button type="button" class="dj-btn" style="width:100%;margin-bottom:12px" data-act="imp-form">Preencher com arquivo do BSC200 (GPX ou FIT)</button>
    ${campo('Data', `<input type="date" name="data" required value="${d.data || hoje()}">`)}
    <div class="dj-par">${campo('Distância (km)', `<input name="km" inputmode="decimal" placeholder="0 = descanso" value="${d.km ? n2(d.km).replace('.', '') : ''}">`)}${campo('Velocidade máx. (km/h)', `<input name="vmax" inputmode="decimal" value="${d.vmax ? n1(d.vmax) : ''}">`)}</div>
    <div class="dj-trio">${campo('Horas', `<input name="h" inputmode="numeric" value="${min ? Math.floor(min / 60) : ''}">`)}${campo('Minutos', `<input name="m" inputmode="numeric" value="${min ? Math.round(min % 60) : ''}">`)}${campo('Subida (m)', `<input name="subida" inputmode="numeric" value="${d.subida ? Math.round(d.subida) : ''}">`)}</div>
    <div class="dj-par">${campo('Saí de', `<input name="de" value="${esc(d.de || '')}">`)}${campo('Cheguei em', `<input name="para" value="${esc(d.para || '')}">`)}</div>
    <div class="dj-par">${campo('País', `<select name="pais">${opcoes(PAISES, d.pais || paisSugerido())}</select>`)}${campo('Dormi em', `<select name="pernoite"><option value="">—</option>${opcoes(Object.entries(PERNOITES), d.pernoite || '')}</select>`)}</div>
    ${campo('Clima', `<select name="clima"><option value="">—</option>${opcoes(CLIMAS, d.clima || '')}</select>`)}
    ${campo('Anotações', `<textarea name="nota">${esc(d.nota || '')}</textarea>`)}
    <p class="dj-erro" id="dj-erro"></p><div class="dj-acoes"><button type="button" class="dj-btn" data-act="fechar">Cancelar</button><button class="dj-btn dj-p" type="submit">Salvar</button></div></form>`);
}
function lerNumero(f, nome) { const v = num(f.elements[nome].value); return Number.isFinite(v) ? v : 0; }
function enviarDia(ev) {
  ev.preventDefault();
  const f = ev.target, erro = $('#dj-erro');
  const data = f.elements.data.value, km = lerNumero(f, 'km'), min = Math.round(lerNumero(f, 'h') * 60 + lerNumero(f, 'm'));
  if (!data) { erro.textContent = 'Escolha a data.'; return; }
  if (km < 0 || km > 1500) { erro.textContent = 'Distância fora do normal.'; return; }
  const base = pend.base, d = { ...base };
  delete d._trilha;
  Object.assign(d, { data, km, min, subida: lerNumero(f, 'subida'), vmax: lerNumero(f, 'vmax'), pais: f.elements.pais.value, de: f.elements.de.value.trim(), para: f.elements.para.value.trim(), pernoite: f.elements.pernoite.value, clima: f.elements.clima.value, nota: f.elements.nota.value.trim(), fonte: base.fonte || 'manual' });
  const trilha = pend.trilha;
  fecharSheet(); salvarDia(d, trilha); aviso('Dia salvo.');
}

function candidatoParaDia(c) {
  return { data: c.data || hoje(), km: Math.round(c.km * 100) / 100, min: Math.round(c.min), subida: Math.round(c.subida || 0), vmax: Math.round((c.vmax || 0) * 10) / 10, pais: paisSugerido(), fonte: c.fonte, assinatura: c.assinatura, arquivo: c.arquivo, _trilha: c.trilha };
}
async function lerVarios(files) {
  const novos = [], erros = [];
  for (const f of files) { try { novos.push(...await lerArquivo(f)); } catch (e) { erros.push(`${f.name}: ${e.message}`); } }
  return { novos, erros };
}
async function importarLista(files) {
  if (!files.length) return;
  aviso('Lendo arquivo…');
  const { novos, erros } = await lerVarios(files);
  const ja = new Set(S.dias.map(d => d.assinatura).filter(Boolean));
  const livres = novos.filter(c => !ja.has(c.assinatura));
  const repetidos = novos.length - livres.length;
  if (livres.length === 1 && files.length === 1) { formDia(candidatoParaDia(livres[0])); return; }
  for (const c of livres) { const d = candidatoParaDia(c), tr = d._trilha; delete d._trilha; salvarDia(d, tr); }
  const partes = [];
  if (livres.length) partes.push(`${livres.length} ${livres.length === 1 ? 'dia importado' : 'dias importados'}`);
  if (repetidos) partes.push(`${repetidos} já estava${repetidos > 1 ? 'm' : ''} importado${repetidos > 1 ? 's' : ''}`);
  if (erros.length) partes.push(erros[0]);
  aviso(partes.join(' · ') || 'Nada para importar.');
}
async function importarNoForm(file) {
  if (!file) return;
  try {
    const [c] = await lerArquivo(file); const f = $('#dj-f-dia'); if (!f || !c) return;
    const set = (n, v) => { if (v !== '' && v != null) f.elements[n].value = v; };
    set('data', c.data); set('km', c.km ? n2(c.km).replace('.', '') : ''); set('vmax', c.vmax ? n1(c.vmax) : '');
    const mi = Math.round(c.min); set('h', mi ? Math.floor(mi / 60) : ''); set('m', mi ? mi % 60 : ''); set('subida', c.subida ? Math.round(c.subida) : '');
    pend.trilha = c.trilha; pend.base = { ...pend.base, fonte: c.fonte, assinatura: c.assinatura, arquivo: c.arquivo };
    aviso('Preenchido com os dados do arquivo.');
  } catch (e) { $('#dj-erro').textContent = e.message; }
}

// ---------- GASTOS ----------
function telaGastos() {
  const barra = `<div class="dj-bts"><button class="dj-btn dj-p" data-act="novo-gasto">Novo gasto</button></div>`;
  if (!S.gastos.length) return barra + `<div class="dj-vazio"><p>Nenhum gasto registrado ainda.</p></div>`;
  let o = barra;
  o += `<div class="dj-tiles">${tile(brl0(st.totalBRL), 'total', 'd')}${tile(brl(st.gastoPorDia), 'por dia', 'd')}${tile(brl(st.gastoPorKm), 'por km', 'd')}</div>`;
  const cartaoPag = st.porPag.find(p => p[0] === 'Cartão');
  if (cartaoPag) o += `<p class="dj-nota" style="margin:-4px 4px 12px">${n0(cartaoPag[1] / st.totalBRL * 100)}% do que você gastou foi no cartão.</p>`;
  o += cartao('Por categoria', hbarras(st.porCat.map(([c, v]) => ({ nome: c, v, txt: `${brl0(v)} · ${n0(v / st.totalBRL * 100)}%` }))), '', false);
  if (st.serieGastoMes.length > 1) o += cartao('Gasto por mês', barras(st.serieGastoMes.map(s => ({ v: s.v, x: mesCurto(s.k), t: `${mesLongo(s.k)} · ${brl0(s.v)}` })), { cor: 'var(--side)', fmt: v => n0(v) }));
  if (st.porPag.length > 1) o += cartao('Forma de pagamento', hbarras(st.porPag.map(([c, v]) => ({ nome: c, v, txt: brl0(v) }))), '', false);
  if (st.diaMaisCaro) o += `<p class="dj-nota" style="margin:0 4px 12px">Dia mais caro: ${dataLonga(st.diaMaisCaro[0])} (${brl(st.diaMaisCaro[1])}).</p>`;
  const cats = ['Todas', ...CATS.filter(c => S.gastos.some(g => g.cat === c))];
  o += `<h2>Lançamentos</h2><div class="dj-chips">${cats.map(c => `<button class="dj-chip" data-act="fcat" data-c="${esc(c)}" aria-pressed="${c === filtroCat}">${esc(c)}</button>`).join('')}</div>`;
  const lista = S.gastos.filter(g => filtroCat === 'Todas' || g.cat === filtroCat);
  const soma = lista.reduce((t, g) => t + g.brl, 0);
  if (filtroCat !== 'Todas') o += `<div class="dj-grupo"><span>${esc(filtroCat)}</span><span>${brl(soma)}</span></div>`;
  for (const g of lista) {
    o += `<button class="dj-linha dj-g" data-act="gasto" data-id="${esc(g.id)}"><div class="dj-dt"><b>${g.data.slice(8)}</b><span>${mesCurto(g.data)}</span></div><div class="dj-mid"><div class="dj-t1">${esc(g.desc || g.cat)}</div>
      <div class="dj-t2">${esc(g.cat)} · ${esc(g.pag)} ${FLAG[g.pais] || ''}</div></div><div class="dj-dir">${brl(g.brl)}${g.moeda !== 'BRL' ? `<small>${esc(dinheiro(g.valor, g.moeda))}</small>` : ''}</div></button>`;
  }
  return o;
}

function formGasto(g = {}) {
  const novo = !g.id, pais = g.pais || paisSugerido(), moeda = g.moeda || MOEDA_PAIS[pais] || 'BRL';
  pend = { gBrlManual: !novo };
  abrirSheet(`<h2>${novo ? 'Novo gasto' : 'Editar gasto'}</h2><form id="dj-f-gasto" autocomplete="off">
    <div class="dj-par">${campo('Data', `<input type="date" name="data" required value="${g.data || hoje()}">`)}${campo('País', `<select name="pais">${opcoes(PAISES, pais)}</select>`)}</div>
    <div class="dj-par">${campo('Valor', `<input name="valor" inputmode="decimal" required value="${g.valor ? String(g.valor).replace('.', ',') : ''}">`)}${campo('Moeda', `<select name="moeda">${opcoes(MOEDAS, moeda)}</select>`)}</div>
    <div id="dj-bloco-brl">${campo('Em R$', `<input name="brl" inputmode="decimal" value="${g.brl ? String(g.brl).replace('.', ',') : ''}">`, '<span id="dj-dica-taxa"></span>')}</div>
    <div class="dj-par">${campo('Categoria', `<select name="cat">${opcoes(CATS, g.cat || 'Comida')}</select>`)}${campo('Pago com', `<select name="pag">${opcoes(PAGS, g.pag || 'Cartão')}</select>`)}</div>
    ${campo('Descrição', `<input name="desc" value="${esc(g.desc || '')}" placeholder="opcional">`)}
    <p class="dj-erro" id="dj-erro"></p><div class="dj-acoes"><button type="button" class="dj-btn" data-act="fechar">Cancelar</button><button class="dj-btn dj-p" type="submit">Salvar</button></div></form>`);
  ajustarBRL(true);
}
function ajustarBRL(inicial) {
  const f = $('#dj-f-gasto'); if (!f) return;
  const moeda = f.elements.moeda.value, bloco = $('#dj-bloco-brl'), valor = num(f.elements.valor.value);
  bloco.style.display = moeda === 'BRL' ? 'none' : '';
  if (moeda === 'BRL') return;
  const taxa = S.cfg.taxas[moeda];
  $('#dj-dica-taxa').textContent = taxa ? `Última cotação que você usou: 1 ${moeda} = ${brl(taxa)}. Confira o valor na fatura.` : `Digite quanto custou em reais (veja no app do banco). Eu guardo a cotação para as próximas vezes.`;
  if (!pend.gBrlManual && !inicial || (inicial && !f.elements.brl.value && taxa)) { if (taxa && valor > 0) f.elements.brl.value = n2(valor * taxa).replace('.', ''); else if (!pend.gBrlManual) f.elements.brl.value = ''; }
}
function enviarGasto(ev) {
  ev.preventDefault();
  const f = ev.target, erro = $('#dj-erro'), moeda = f.elements.moeda.value, valor = num(f.elements.valor.value);
  if (!(valor > 0)) { erro.textContent = 'Digite o valor.'; return; }
  let reais = moeda === 'BRL' ? valor : num(f.elements.brl.value);
  if (!(reais > 0)) { erro.textContent = 'Digite quanto deu em reais.'; return; }
  const g = { ...(S.gastos.find(x => x.id === pend.id) || {}), id: pend.id, data: f.elements.data.value, valor, moeda, brl: Math.round(reais * 100) / 100, cat: f.elements.cat.value, pag: f.elements.pag.value, desc: f.elements.desc.value.trim(), pais: f.elements.pais.value };
  fecharSheet(); salvarGasto(g); aviso('Gasto salvo.');
}

function detalheGasto(id) {
  const g = S.gastos.find(x => x.id === id); if (!g) return;
  abrirSheet(`<h2>${esc(g.desc || g.cat)}</h2><div class="dj-tiles">${tile(brl(g.brl), 'em reais', 'd')}${g.moeda !== 'BRL' ? tile(esc(dinheiro(g.valor, g.moeda)), 'valor original', 'd') : ''}${tile(esc(g.cat), 'categoria')}${tile(esc(g.pag), 'pago com')}${tile(dataLonga(g.data), 'data')}${tile((FLAG[g.pais] || '') + ' ' + esc(g.pais || ''), 'país')}</div>
    <div class="dj-acoes"><button class="dj-btn" data-act="editar-gasto" data-id="${esc(id)}">Editar</button><button class="dj-btn dj-d" data-act="apagar-gasto" data-id="${esc(id)}">Apagar</button><button class="dj-btn dj-tudo" data-act="fechar">Fechar</button></div>`);
}

// ---------- GRÁFICOS ----------
function telaGraficos() {
  if (st.vazio) return `<div class="dj-vazio"><p>Os gráficos aparecem quando você registrar o primeiro dia.</p><div class="dj-bts"><button class="dj-btn" data-act="exemplo">Ver com dados de exemplo</button></div></div>`;
  const X = (l, f = F.dm) => l.map(r => ({ v: r.v, x: f(r.data), t: '' }));
  const dia = (l, fmt, cor, cada) => barras(l.map(r => ({ v: r.v, x: dm(r.data), t: `${dm(r.data)} · ${fmt(r.v)}` })), { cor, fmt: v => n0(v), cada });
  const e = extras(S, st);
  const sem = (l, fmt, cor) => barras(l.map(s => ({ v: s.v, x: dm(s.k), t: `Semana de ${dm(s.k)} · ${fmt(s.v)}` })), { cor, fmt: v => n0(v) });
  const mes = (l, fmt, cor) => barras(l.map(s => ({ v: s.v, x: mesCurto(s.k), t: `${mesLongo(s.k)} · ${fmt(s.v)}` })), { cor, fmt: v => n0(v) });
  const k = v => n1(v) + ' km', R = 'var(--route)', A = 'var(--side)';
  let o = '<h2>Pedaladas</h2>';
  o += cartao('Km por dia (últimos 60 dias)', dia(e.ultKm, k, R, 10));
  if (st.serieMeses.length) o += cartao('Km por mês', mes(st.serieMeses, v => n0(v) + ' km', R));
  o += cartao('Velocidade média por dia (km/h)', dia(e.ultVel, v => n1(v) + ' km/h', R, 10));
  if (st.serieSemanas.length > 1) o += cartao('Velocidade média por semana (km/h)', sem(e.serieVelSem, v => n1(v) + ' km/h', R));
  o += cartao('Horas pedalando por dia', dia(e.ultH, v => n1(v) + ' h', R, 10));
  if (e.acTempo.length > 1) o += cartao('Horas acumuladas', linha(e.acTempo, { un: 'h' }));
  o += cartao('Subida por dia (m)', dia(e.ultSub, v => n0(v) + ' m', R, 10));
  if (e.acSub.length > 1) o += cartao('Subida acumulada (m)', linha(e.acSub, { un: 'm' }));
  const med = e.semDia.map((w, i) => ({ v: w.n ? w.s / w.n : 0, x: ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'][i], t: `${['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][i]} · média ${n1(w.n ? w.s / w.n : 0)} km em ${w.n} dias` }));
  o += cartao('Média de km por dia da semana', barras(med, { cada: 1 }));
  const fx = e.faixas;
  o += cartao('Quantos dias em cada faixa de km', barras(fx.map(f => ({ v: f.v, x: f.nome, t: `${f.nome} · ${f.v} dias` })), { cada: 1, fmt: v => n0(v) }));
  if (e.clima.length) o += `<section class="dj-card"><h3>Clima nos dias</h3>${hbarras(e.clima.map(([c, v]) => ({ nome: c, v, txt: `${v} ${v === 1 ? 'dia' : 'dias'}` })), 'var(--route)')}</section>`;
  if (st.porPais.length) o += `<section class="dj-card"><h3>Km por país</h3>${hbarras(st.porPais.filter(p => p.km > 0).map(p => ({ nome: (FLAG[p.pais] || '') + ' ' + p.pais, v: p.km, txt: n0(p.km) + ' km' })), 'var(--route)')}</section>`;
  o += '<h2>Dinheiro</h2>';
  o += cartao('Gasto por dia (últimos 60 dias, R$)', dia(e.ultGasto, brl0, A, 10));
  if (st.serieSemanas.length > 1) o += cartao('Gasto por semana (R$)', sem(e.serieSemG, brl0, A));
  if (st.serieGastoMes.length > 1) o += cartao('Gasto por mês (R$)', mes(st.serieGastoMes, brl0, A));
  if (e.acGasto.length > 1) o += cartao('Gasto acumulado (R$)', linha(e.acGasto, { un: 'R$', cor: A }));
  if (e.custoKmMes.some(m => m.v > 0)) o += cartao('Custo por km em cada mês (R$)', barras(e.custoKmMes.map(m => ({ v: m.v, x: mesCurto(m.k), t: `${mesLongo(m.k)} · ${brl(m.v)} por km` })), { cor: A, fmt: v => n1(v) }));
  if (st.porCat.length) o += `<section class="dj-card"><h3>Reais por km, por categoria</h3>${hbarras(e.porCatPorKm.map(([c, v]) => ({ nome: c, v, txt: brl(v) })))}</section>`;
  const gp = st.porPais.filter(p => p.gasto > 0);
  if (gp.length) o += `<section class="dj-card"><h3>Gasto por país</h3>${hbarras(gp.map(p => ({ nome: (FLAG[p.pais] || '') + ' ' + p.pais, v: p.gasto, txt: brl0(p.gasto) })))}</section>`;
  return o;
}

// ---------- MAIS ----------
function telaMais() {
  let o = '';
  if (st.porPais.length) {
    o += `<h2>Por país</h2><section class="dj-card"><div class="dj-rec">${st.porPais.map(p => `<div><span>${FLAG[p.pais] || '🌎'} ${esc(p.pais)}</span><b>${n0(p.km)} km · ${p.dias} d · ${brl0(p.gasto)}</b></div>`).join('')}</div></section>`;
  }
  const nn = st.noites, tn = nn.barraca + nn.pousada + nn.casa + nn.outro;
  if (tn) o += `<h2>Onde você dormiu</h2><section class="dj-card">${hbarras(Object.entries(PERNOITES).filter(([k]) => nn[k]).map(([k, t]) => ({ nome: t, v: nn[k], txt: `${nn[k]} ${nn[k] === 1 ? 'noite' : 'noites'}` })), 'var(--route)')}${st.custoNoite ? `<p class="dj-nota">Média de ${brl(st.custoNoite)} por noite de pousada (soma de “Hospedagem” ÷ noites em pousada).</p>` : ''}</section>`;

  o += `<h2>Peças da bike</h2>`;
  if (S.pecas.length) o += S.pecas.map(p => { const uso = Math.max(0, st.odometro - p.odo), pc = p.vida ? Math.min(100, uso / p.vida * 100) : 0; return `<button class="dj-linha dj-peca" data-act="peca" data-id="${esc(p.id)}"><div class="dj-mid"><div class="dj-t1">${esc(p.nome)}</div><div class="dj-t2">${n0(uso)} km${p.vida ? ` de ${n0(p.vida)} km` : ''}</div>${p.vida ? `<div class="dj-barra"><i class="${pc >= 85 ? 'dj-alto' : ''}" style="width:${pc}%"></i></div>` : ''}</div></button>`; }).join('');
  o += `<div class="dj-bts"><button class="dj-btn" data-act="nova-peca">Adicionar peça</button></div>`;

  o += telaChecklist();
  o += telaMapasOffline();
  o += `<h2>Dados</h2><div class="dj-menu">
    <button data-act="exp-backup"><span>Salvar backup único<small>Rota (visitadas + cronograma) e diário num arquivo só, para guardar no Drive${S.cfg.ultimoBackup ? ` · último em ${dataLonga(F.iso(new Date(S.cfg.ultimoBackup)))}` : ''}</small></span><span class="dj-seta">›</span></button>
    <button data-act="imp-backup"><span>Restaurar backup<small>Aceita o backup único novo e o backup antigo do Diário</small></span><span class="dj-seta">›</span></button>
    <button data-act="csv-dias"><span>Dias em planilha (CSV)</span><span class="dj-seta">›</span></button>
    <button data-act="csv-gastos"><span>Gastos em planilha (CSV)</span><span class="dj-seta">›</span></button></div>
    <h2>Ajustes</h2><div class="dj-menu"><button data-act="cfg"><span>Viagem e cotações<small>Saída ${dataLonga(S.cfg.inicio)} · ${n0(S.cfg.metaKm)} km · ${n0(S.cfg.diasPlanejados)} dias</small></span><span class="dj-seta">›</span></button>
    <button data-act="tema"><span>Tema<small>${rotuloTema()}</small></span><span class="dj-seta">›</span></button>
    ${cfgForaDoPadrao() ? '<button data-act="padrao-novo"><span>Adotar o padrão novo da viagem<small>Saída 20/1/2027 · meta de 26.545 km (a rota) · 597 dias a 60 km/dia. Não apaga registros.</small></span><span class="dj-seta">›</span></button>' : ''}
    ${temExemplo() ? '<button data-act="limpar-exemplo"><span>Apagar dados de exemplo</span><span class="dj-seta">›</span></button>' : (!S.dias.length && !S.gastos.length ? '<button data-act="exemplo"><span>Ver com dados de exemplo</span><span class="dj-seta">›</span></button>' : '')}</div>
    <p class="dj-nota" style="text-align:center">Tudo fica só no seu celular. O backup é o seu seguro: salve no Drive de vez em quando.</p>`;
  return o;
}

function formCfg() {
  const taxas = MOEDAS.filter(m => m !== 'BRL');
  abrirSheet(`<h2>Viagem e cotações</h2><form id="dj-f-cfg" autocomplete="off">
    ${campo('Data de saída', `<input type="date" name="inicio" value="${S.cfg.inicio}">`)}
    <div class="dj-par">${campo('Meta (km)', `<input name="metaKm" inputmode="decimal" value="${S.cfg.metaKm}">`)}${campo('Dias planejados', `<input name="dias" inputmode="numeric" value="${S.cfg.diasPlanejados}">`)}</div>
    ${campo('Km que a bike já tinha', `<input name="odo" inputmode="decimal" value="${S.cfg.odometro || ''}">`, 'Para o odômetro e o desgaste das peças.')}
    <h3 style="margin-top:16px">Cotações (quanto vale 1 em reais)</h3><p class="dj-nota" style="margin:0 0 10px">Se ficar vazio, o app pede o valor em R$ no gasto e guarda a cotação.</p>
    ${taxas.map(m => `<div class="dj-cot"><span>1 ${m} =</span><input name="t-${m}" inputmode="decimal" placeholder="R$" value="${S.cfg.taxas[m] ? String(Math.round(S.cfg.taxas[m] * 100000) / 100000).replace('.', ',') : ''}" style="border:1px solid var(--line);background:var(--field);border-radius:12px;padding:10px 12px;min-height:44px;width:100%"></div>`).join('')}
    <p class="dj-erro" id="dj-erro"></p><div class="dj-acoes"><button type="button" class="dj-btn" data-act="fechar">Cancelar</button><button class="dj-btn dj-p" type="submit">Salvar</button></div></form>`);
}
function enviarCfg(ev) {
  ev.preventDefault(); const f = ev.target;
  const meta = num(f.elements.metaKm.value), dias = Math.round(num(f.elements.dias.value));
  if (!(meta > 0) || !(dias > 0) || !f.elements.inicio.value) { $('#dj-erro').textContent = 'Confira a data, a meta e os dias.'; return; }
  const odo = num(f.elements.odo.value);
  for (const m of MOEDAS) if (m !== 'BRL') { const v = num(f.elements['t-' + m].value); salvarTaxa(m, Number.isFinite(v) ? v : 0); }
  fecharSheet(); salvarCfg({ inicio: f.elements.inicio.value, metaKm: meta, diasPlanejados: dias, odometro: Number.isFinite(odo) ? odo : 0 }); aviso('Ajustes salvos.');
}
function formPeca(p = {}) {
  pend = { id: p.id };
  abrirSheet(`<h2>${p.id ? 'Editar peça' : 'Nova peça'}</h2><form id="dj-f-peca" autocomplete="off">
    ${campo('Peça', `<input name="nome" required value="${esc(p.nome || '')}" placeholder="Pneu traseiro, corrente…">`)}
    ${campo('Odômetro quando instalou (km)', `<input name="odo" inputmode="decimal" value="${p.odo != null ? p.odo : Math.round(st.odometro)}">`, 'O odômetro de hoje já vem preenchido.')}
    ${campo('Vida útil estimada (km)', `<input name="vida" inputmode="decimal" value="${p.vida || ''}" placeholder="opcional">`)}
    <p class="dj-erro" id="dj-erro"></p><div class="dj-acoes">${p.id ? '<button type="button" class="dj-btn dj-d" data-act="apagar-peca" data-id="' + esc(p.id) + '">Apagar</button>' : '<button type="button" class="dj-btn" data-act="fechar">Cancelar</button>'}<button class="dj-btn dj-p" type="submit">Salvar</button></div></form>`);
}
function enviarPeca(ev) {
  ev.preventDefault(); const f = ev.target, nome = f.elements.nome.value.trim();
  if (!nome) { $('#dj-erro').textContent = 'Dê um nome à peça.'; return; }
  const odo = num(f.elements.odo.value), vida = num(f.elements.vida.value);
  const old = S.pecas.find(x => x.id === pend.id) || {};
  fecharSheet(); salvarPeca({ ...old, id: pend.id, nome, odo: Number.isFinite(odo) ? odo : 0, vida: Number.isFinite(vida) ? vida : 0 });
}

function confirmar(titulo, texto, rotulo, act, id) {
  abrirSheet(`<h2>${esc(titulo)}</h2><p style="color:var(--muted)">${esc(texto)}</p><div class="dj-acoes"><button class="dj-btn" data-act="fechar">Cancelar</button><button class="dj-btn dj-d" data-act="${act}" data-id="${esc(id || '')}">${esc(rotulo)}</button></div>`);
}

// ---------- backup e CSV ----------
async function fazerBackup() {
  try {
    const r = rota();
    const envelope = montarBackupV2({
      visitados: r ? r.visitados() : [],
      cfgRota: r ? r.cfgRota() : {},
      estado: JSON.parse(JSON.stringify(S)),
      tracks: await coletarTracks(),
    });
    const ok = await salvarArquivo(`rotas-de-bike-backup-${hoje()}.json`, JSON.stringify(envelope), 'application/json');
    if (ok) { marcarBackup(); aviso('Backup único gerado. Salve no Drive.'); }
  } catch (e) { aviso('Não consegui gerar o backup: ' + e.message); }
}
function escolherModoBackup(texto) {
  let b;
  try { b = lerBackupTexto(texto); } // valida o esquema inteiro antes de gravar qualquer coisa
  catch (e) { aviso(e.message); return; }
  pend = { backup: b };
  const quando = b.exportadoEm ? dataLonga(F.iso(new Date(b.exportadoEm))) : 'data desconhecida';
  const partes = [`${b.resumo.dias} dias`, `${b.resumo.gastos} gastos`, `${b.resumo.pecas} peças`];
  if (b.resumo.fronteiras) partes.push(`${b.resumo.fronteiras} registros de fronteira`);
  if (b.tipo === 'v2') {
    partes.unshift(`${b.resumo.visitados} paradas visitadas`);
    if (b.resumo.paradasEditadas) partes.push(`${b.resumo.paradasEditadas} paradas com dias editados`);
  }
  abrirSheet(`<h2>Restaurar backup</h2>
    <p style="color:var(--muted)">${b.tipo === 'v2' ? 'Backup único (rota + diário)' : 'Backup antigo do Diário da Viagem (só o diário; a rota não muda)'} salvo em ${quando}: ${partes.join(' · ')}.</p>
    <div class="dj-bts"><button class="dj-btn dj-p" data-act="restaurar" data-modo="mesclar">Juntar com o que já tenho</button><button class="dj-btn dj-d" data-act="restaurar" data-modo="substituir">Substituir tudo${b.tipo === 'v2' ? ' (rota e diário)' : ''}</button><button class="dj-btn" data-act="fechar">Cancelar</button></div>`);
}
async function restaurarBackup(modo) {
  const b = pend?.backup; if (!b) return;
  try {
    await aplicarBackupDiario(b.estado, b.tracks, modo);
    const r = rota();
    if (b.tipo === 'v2' && r) {
      const visitados = aplicarVisitados(r.visitados(), b.rota.visitados || [], modo);
      // substituir: cronograma inteiro do backup. juntar: mantém o seu e
      // só soma os dias parados editados (o do backup ganha por parada).
      const cfg = modo === 'substituir' ? b.rota.cfg
        : b.rota.cfg?.paradas ? { paradas: { ...(r.cfgRota().paradas || {}), ...b.rota.cfg.paradas } } : null;
      r.aplicarEstado({ visitados, cfg });
    }
    fecharSheet();
    aviso(`Restaurado: ${b.resumo.dias} dias e ${b.resumo.gastos} gastos${b.tipo === 'v2' ? ' e as paradas visitadas' : ''}.`);
  } catch (e) { aviso('Não consegui restaurar: ' + e.message); }
}
const csv = (cab, linhas) => '﻿' + [cab, ...linhas].map(l => l.map(c => { const s = typeof c === 'number' ? String(c).replace('.', ',') : String(c ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n');
async function exportarCSV(tipo) {
  try {
    const txt = tipo === 'dias'
      ? csv(['data', 'km', 'minutos', 'subida_m', 'vel_max_kmh', 'pais', 'saiu_de', 'chegou_em', 'dormiu_em', 'clima', 'nota'], S.dias.map(d => [d.data, d.km, d.min, Math.round(d.subida || 0), d.vmax || 0, d.pais || '', d.de || '', d.para || '', d.pernoite || '', d.clima || '', d.nota || '']))
      : csv(['data', 'valor', 'moeda', 'reais', 'categoria', 'pagamento', 'descricao', 'pais'], S.gastos.map(g => [g.data, g.valor, g.moeda, g.brl, g.cat, g.pag, g.desc || '', g.pais || '']));
    await salvarArquivo(`${tipo}-${hoje()}.csv`, txt, 'text/csv');
  } catch (e) { aviso('Não consegui exportar: ' + e.message); }
}

// ---------- checklist / documentos ----------
const SUGESTOES_CHECKLIST = [
  ['Documentos', 'Passaporte válido'], ['Documentos', 'RG e CNH (fotos no celular e cópia impressa)'],
  ['Documentos', 'Cartão de vacinação'], ['Documentos', 'Seguro viagem / saúde'],
  ['Documentos', 'Cartões do banco liberados para o exterior'], ['Documentos', 'Cópias dos documentos na nuvem'],
  ['Bike', 'Revisão completa antes de sair'], ['Bike', 'Câmaras e remendos'], ['Bike', 'Corrente reserva'],
  ['Bike', 'Pastilhas de freio reservas'], ['Bike', 'Raios reservas do tamanho certo'],
  ['Estrada', 'Filtro de água'], ['Estrada', 'Mapas offline baixados'], ['Estrada', 'Backup feito e salvo no Drive'],
];
function telaChecklist() {
  const itens = S.checklist || [];
  let o = `<h2>Checklist e documentos</h2>`;
  if (!itens.length) {
    o += `<section class="dj-card"><p style="margin:0">Lista simples para não esquecer documento nem peça. Comece pelas sugestões ou adicione os seus itens.</p>
      <div class="dj-bts" style="margin-top:10px"><button class="dj-btn dj-p" data-act="check-sugestoes">Adicionar sugestões</button></div></section>`;
  } else {
    const feitos = itens.filter(i => i.feito).length;
    o += `<p class="dj-nota" style="margin:0 4px 8px">${feitos} de ${itens.length} prontos.</p>`;
    let cat = null;
    for (const item of itens) {
      if ((item.categoria || 'Outros') !== cat) { cat = item.categoria || 'Outros'; o += `<div class="dj-grupo"><span>${esc(cat)}</span></div>`; }
      o += `<div class="dj-check"><button class="dj-check-box" data-act="check-toggle" data-id="${esc(item.id)}" aria-pressed="${!!item.feito}" aria-label="${item.feito ? 'Desmarcar' : 'Marcar'} ${esc(item.texto)}">${item.feito ? '✓' : ''}</button>
        <span class="dj-check-txt ${item.feito ? 'dj-feito' : ''}">${esc(item.texto)}</span>
        <button class="dj-check-x" data-act="check-apagar" data-id="${esc(item.id)}" aria-label="Apagar ${esc(item.texto)}">×</button></div>`;
    }
  }
  o += `<form id="dj-f-check" class="dj-check-form" autocomplete="off">
    <input name="texto" placeholder="Novo item (ex.: passaporte)" aria-label="Novo item da checklist">
    <select name="categoria" aria-label="Categoria">${opcoes(['Documentos', 'Bike', 'Estrada', 'Outros'], 'Documentos')}</select>
    <button class="dj-btn dj-p" type="submit">Adicionar</button></form>`;
  return o;
}

// ---------- tema ----------
// Padrão de abertura: Preto AMOLED ('escuro'). Quem já tinha escolhido
// automático/claro/escuro mantém a escolha salva; 'escuro' é o AMOLED.
const TEMA_KEY = 'tema-v1';
function temaAtual() {
  try { const t = localStorage.getItem(TEMA_KEY); return ['auto', 'claro', 'escuro'].includes(t) ? t : 'escuro'; }
  catch { return 'escuro'; }
}
function rotuloTema() { return { auto: 'Automático (segue o aparelho)', claro: 'Claro', escuro: 'Preto AMOLED' }[temaAtual()]; }
function aplicarTema(tema) {
  try { localStorage.setItem(TEMA_KEY, tema); } catch { /* sem problema */ }
  if (tema === 'claro') document.documentElement.dataset.theme = 'light';
  else if (tema === 'escuro') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  const escuro = tema === 'escuro' || (tema === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.style.background = escuro ? '#000' : '#E7ECE4';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', escuro ? '#000000' : '#E7ECE4');
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', escuro ? 'dark' : 'light');
  aplicarBarrasSistema(escuro);
}
function cfgForaDoPadrao() {
  return S.cfg.inicio !== PADRAO_VIAGEM.inicio || S.cfg.metaKm !== PADRAO_VIAGEM.metaKm || S.cfg.diasPlanejados !== PADRAO_VIAGEM.diasPlanejados;
}

// ---------- HOJE / estrada (GPS + próxima parada) ----------
let gps = { estado: 'parado', pos: null, erro: '', assistindo: false, kmManual: null };
let gpsWatchId = null;

function kmHoje() {
  if (gps.pos) return gps.pos.km;
  if (gps.kmManual != null) return gps.kmManual;
  return kmAtualRota();
}
function telaHoje() {
  const r = rota();
  if (!r) return '<p class="dj-vazio-mini">Carregando a rota…</p>';
  const km = kmHoje();
  const info = ateProximaParada({ perfil: r.dados.perfil, paradas: r.paradasNaRota, etapas: r.dados.etapas }, km);
  const fonte = gps.pos ? `GPS${gps.pos.precisao ? ` · precisão de ~${n0(gps.pos.precisao)} m` : ''}`
    : gps.kmManual != null ? 'km informado por você' : 'estimativa pelo diário e pelas paradas visitadas';
  let o = bannerErro();
  o += `<div class="dj-hero"><div class="dj-big">${n0(km)}<small>km</small></div>
    <div class="dj-de">de ${n0(r.dados.regiao.km)} km da rota · ${fonte}</div>
    <div class="dj-prog" role="img" aria-label="Progresso na rota"><i style="width:${Math.min(100, km / r.dados.regiao.km * 100)}%"></i></div>
    <div class="dj-leg"><span>Tanque Novo</span><span>${n1(km / r.dados.regiao.km * 100)}%</span><span>Tanque Novo</span></div></div>`;

  if (gps.pos && gps.pos.distanciaKm > 2) {
    o += `<div class="dj-banner"><span>Você está a <b>${n1(gps.pos.distanciaKm)} km</b> da linha da rota — o km acima é o ponto mais perto dela, pode enganar se você desviou.</span></div>`;
  }
  if (gps.erro) o += `<div class="dj-banner dj-banner-erro" role="alert"><span>${esc(gps.erro)}</span></div>`;

  o += `<div class="dj-bts duas">
    <button class="dj-btn dj-p" data-act="gps" ${gps.estado === 'buscando' ? 'disabled' : ''}>${gps.estado === 'buscando' ? 'Buscando GPS…' : gps.pos ? 'Atualizar GPS' : 'Usar meu GPS'}</button>
    <button class="dj-btn" data-act="gps-seguir" aria-pressed="${gps.assistindo}">${gps.assistindo ? 'Parar de seguir' : 'Seguir no mapa'}</button></div>`;

  const ant = info.anterior, prox = info.proxima;
  o += `<div class="dj-tiles">
    ${tile(ant ? esc(ant.nome) : '—', ant ? `parada anterior · km ${n0(ant.km)}` : 'parada anterior')}
    ${prox ? tile(esc(prox.nome), `próxima parada · km ${n0(prox.km)}`) : tile('Volta fechada', 'próxima parada')}
    ${prox ? tile(n1(info.kmFaltam) + '<small> km</small>', 'até a próxima parada') : ''}
    ${prox ? tile('↑ ' + n0(info.subida) + '<small> m</small>', 'subida até lá') : ''}
    ${prox ? tile(info.rios ? '2–3 L + filtro' : n1(info.agua).replace(',0', '') + '<small> L</small>', info.rios ? 'água (riachos no caminho)' : `água estimada · maior trecho sem cidade ${n0(info.maiorGap)} km`) : ''}
    ${tile(esc(paisSugerido()), 'país (sugerido pela rota)')}
  </div>`;
  if (info.cidades.length) {
    o += `<section class="dj-card"><h3>Cidades no caminho até ${esc(prox.nome)}</h3>
      <p style="margin:0">${info.cidades.map(c => `${esc(c.nome)} <span class="dj-nota">km ${n0(c.km)}</span>`).join(' · ')}</p>
      <p class="dj-nota">Apoio conhecido pelos dados da rota. Postos, fazendas e povoados pequenos não entram na conta — na prática costuma ter mais.</p></section>`;
  } else if (prox) {
    o += `<section class="dj-card"><h3>Até ${esc(prox.nome)}</h3><p style="margin:0">Nenhuma cidade conhecida no caminho pelos dados da rota. Leve a água estimada acima${info.maiorGap > 90 ? ' e prepare-se para acampar no meio' : ''}.</p></section>`;
  }
  if (prox) {
    o += `<div class="dj-bts duas">
      <button class="dj-btn" data-act="ver-parada" data-id="${esc(prox.id)}">Ver ${esc(prox.nome)} na rota</button>
      <button class="dj-btn" data-act="registrar-dia-hoje">Registrar o dia</button></div>`;
  }
  o += `<section class="dj-card"><h3>Sem GPS?</h3>
    <p class="dj-nota" style="margin:0 0 8px">Informe em que km da rota você está (pelo ciclocomputador ou pela última parada) e a tela calcula o resto.</p>
    <form id="dj-f-km" class="dj-check-form" autocomplete="off">
      <input name="km" inputmode="decimal" placeholder="km na rota (0–${n0(r.dados.regiao.km)})" aria-label="Km atual na rota" value="${gps.kmManual != null ? gps.kmManual : ''}">
      <button class="dj-btn" type="submit">Usar este km</button>
      ${gps.kmManual != null || gps.pos ? '<button class="dj-btn" type="button" data-act="gps-limpar">Limpar</button>' : ''}
    </form></section>`;
  const previsto = r.paradaPrevistaHoje();
  if (previsto) o += `<p class="dj-nota" style="margin:0 4px">Pelo cronograma, hoje você estaria perto de <b>${esc(previsto.nome)}</b> (km ${n0(previsto.km)}).</p>`;
  o += bannerPermanencia() + cartaoFolgaHTML();
  return o;
}

async function obterPosicao() {
  // No APK usa o plugin do Capacitor (permissão do Android); no navegador, a API web.
  if (nativo) {
    const { Geolocation } = await import('@capacitor/geolocation');
    let perm = await Geolocation.checkPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') perm = await Geolocation.requestPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') throw new Error('Permissão de localização negada. Libere nas configurações do app ou informe o km manualmente abaixo.');
    const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000 });
    return { lat: p.coords.latitude, lon: p.coords.longitude, precisao: p.coords.accuracy };
  }
  if (!navigator.geolocation) throw new Error('Este aparelho/navegador não tem geolocalização. Informe o km manualmente abaixo.');
  return new Promise((ok, erro) => {
    navigator.geolocation.getCurrentPosition(
      p => ok({ lat: p.coords.latitude, lon: p.coords.longitude, precisao: p.coords.accuracy }),
      e => erro(new Error(e.code === 1
        ? 'Permissão de localização negada. Libere no navegador ou informe o km manualmente abaixo.'
        : 'Não consegui pegar o GPS agora (sinal fraco?). Tente de novo ou informe o km manualmente abaixo.')),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
  });
}
function aplicarPosicao({ lat, lon, precisao }) {
  const r = rota(); if (!r) return;
  const ponto = pontoNaRota(r.dados.perfil, lat, lon);
  gps.pos = { ...ponto, lat, lon, precisao };
  gps.kmManual = null;
  r.mostrarPosicao(lat, lon, precisao);
}
async function usarGPS() {
  gps.estado = 'buscando'; gps.erro = ''; render();
  try {
    aplicarPosicao(await obterPosicao());
    gps.estado = 'ok';
  } catch (e) {
    gps.estado = 'erro';
    gps.erro = e.message || 'Não consegui pegar o GPS.';
  }
  render();
}
async function alternarSeguir() {
  if (gps.assistindo) {
    gps.assistindo = false;
    if (gpsWatchId != null) {
      if (nativo) { const { Geolocation } = await import('@capacitor/geolocation'); await Geolocation.clearWatch({ id: gpsWatchId }); }
      else navigator.geolocation?.clearWatch(gpsWatchId);
      gpsWatchId = null;
    }
    render();
    return;
  }
  try {
    aplicarPosicao(await obterPosicao());
    gps.assistindo = true; gps.erro = '';
    const aoMover = p => { aplicarPosicao({ lat: p.coords.latitude, lon: p.coords.longitude, precisao: p.coords.accuracy }); if (secao === 'hoje') render(); };
    if (nativo) {
      const { Geolocation } = await import('@capacitor/geolocation');
      gpsWatchId = await Geolocation.watchPosition({ enableHighAccuracy: true }, (p, e) => { if (p) aoMover(p); else if (e) { gps.erro = 'Perdi o sinal do GPS.'; render(); } });
    } else if (navigator.geolocation) {
      gpsWatchId = navigator.geolocation.watchPosition(aoMover, () => { gps.erro = 'Perdi o sinal do GPS.'; render(); }, { enableHighAccuracy: true });
    }
  } catch (e) {
    gps.erro = e.message || 'Não consegui pegar o GPS.';
  }
  render();
}

// ---------- MAPAS OFFLINE ----------
const mapaEstado = new Map(); // faseId -> { estimativa, progresso, erro, controller }
let mapaDetalhe = ZOOM_COMPLETO; // 14 completo · 12 essencial
let mapaUso = null;
const mb = bytes => bytes >= 1048576 ? `${n1(bytes / 1048576).replace(',0', '')} MB` : `${n0(bytes / 1024)} KB`;

function telaMapasOffline() {
  const r = rota();
  let o = `<h2 id="mapas-offline">Mapas offline</h2>
    <section class="dj-card">
      <p style="margin:0">Baixe o mapa de cada fase da rota para usar <b>sem internet</b>: só o corredor ao longo da linha (zooms ${8}–${mapaDetalhe}), não o continente. Os dados são do OpenStreetMap, extraídos dos builds diários do Protomaps — nada de baixar tiles em massa dos servidores do OSM/CARTO, que proíbem isso.</p>
      <p class="dj-nota">Depois de baixar, o mapa usa os tiles guardados automaticamente quando ficar sem internet (ou escolha “Offline (baixado)” no tipo de mapa). Fora do corredor e abaixo do zoom 8, volta o desenho vetorial da rota. Acima do zoom baixado, o mapa amplia a imagem.</p>
      ${mapaUso ? `<p class="dj-nota">Armazenamento do app neste aparelho: ${mb(mapaUso.usado)} usados${mapaUso.cota ? ` de ${mb(mapaUso.cota)} disponíveis` : ''}.</p>` : ''}
      <div class="dj-chips" role="group" aria-label="Detalhe do mapa" style="margin-top:10px">
        <button class="dj-chip" data-act="mapa-detalhe" data-z="${ZOOM_COMPLETO}" aria-pressed="${mapaDetalhe === ZOOM_COMPLETO}">Completo · zoom até 14 (ruas)</button>
        <button class="dj-chip" data-act="mapa-detalhe" data-z="${ZOOM_ESSENCIAL}" aria-pressed="${mapaDetalhe === ZOOM_ESSENCIAL}">Essencial · zoom até 12 (estradas)</button>
      </div>
    </section>`;
  for (const fase of FASES_MAPA) {
    const pacote = MapaOffline.pacoteDaFase(fase.id);
    const est = mapaEstado.get(fase.id) || {};
    const faixa = r ? faixaKmDaFase(fase, r.dados.ufs) : null;
    o += `<section class="dj-card dj-mapa-fase">
      <h3>${esc(fase.nome)}</h3>
      <p class="dj-nota" style="margin:0 0 8px">${faixa ? `km ${n0(faixa[0])}–${n0(faixa[1])} da rota · ` : ''}tamanho aproximado: <b>${fase.tamanhoAproxMB[mapaDetalhe]} MB</b> no detalhe ${mapaDetalhe === ZOOM_COMPLETO ? 'completo' : 'essencial'} (calcule para o valor exato de hoje).</p>`;
    if (pacote) {
      o += `<p style="margin:0"><b>Baixado ✓</b> · ${mb(pacote.bytes)} · zoom até ${pacote.zMax} · ${n0(pacote.tiles)} tiles · mapa de ${esc(pacote.build.replace('.pmtiles', ''))} · baixado em ${dataBR(pacote.baixadoEm.slice(0, 10))}</p>
        <div class="dj-bts duas" style="margin-top:10px">
          <button class="dj-btn dj-p" data-act="mapa-usar">Usar no mapa</button>
          <button class="dj-btn dj-d" data-act="mapa-apagar" data-id="${esc(fase.id)}">Apagar pacote</button>
        </div>`;
    } else if (est.progresso) {
      const pct = est.progresso.total ? Math.min(100, est.progresso.feito / est.progresso.total * 100) : 0;
      o += `<p style="margin:0" id="mapa-txt-${fase.id}">${est.progresso.fase === 'planejando' ? 'Calculando o tamanho exato…' : `Baixando… ${mb(est.progresso.feito)} de ${mb(est.progresso.total)} (${n0(pct)}%)`}</p>
        <div class="dj-prog" style="margin:8px 0"><i id="mapa-prog-${fase.id}" style="width:${pct}%"></i></div>
        <div class="dj-bts"><button class="dj-btn" data-act="mapa-cancelar" data-id="${esc(fase.id)}">Cancelar</button></div>`;
    } else {
      if (est.estimativa) {
        o += `<p style="margin:0">Tamanho exato hoje: <b>${mb(est.estimativa.bytes)}</b> · ${n0(est.estimativa.tiles)} tiles (zoom 8–${mapaDetalhe}).</p>`;
      }
      if (est.erro) o += `<p class="dj-nota" style="color:var(--bad)">${esc(est.erro)}</p>`;
      o += `<div class="dj-bts duas" style="margin-top:10px">
          <button class="dj-btn" data-act="mapa-estimar" data-id="${esc(fase.id)}">Calcular tamanho</button>
          <button class="dj-btn dj-p" data-act="mapa-baixar" data-id="${esc(fase.id)}">Baixar ${est.estimativa ? mb(est.estimativa.bytes) : '≈' + fase.tamanhoAproxMB[mapaDetalhe] + ' MB'}</button>
        </div>`;
    }
    o += `</section>`;
  }
  o += `<p class="dj-nota" style="margin:0 4px 12px">Os pacotes ficam só neste aparelho (não vão no backup). Se apagar o app ou limpar os dados, baixe de novo. O mapa baixado é uma foto do OpenStreetMap no dia do download.</p>`;
  return o;
}

async function acaoMapaEstimativa(fase) {
  const est = mapaEstado.get(fase.id) || {};
  est.progresso = { fase: 'planejando', feito: 0, total: 0 }; est.erro = null;
  mapaEstado.set(fase.id, est); render();
  try {
    est.estimativa = await MapaOffline.estimarFase(fase, mapaDetalhe);
  } catch (e) {
    est.erro = 'Não consegui calcular agora (precisa de internet): ' + e.message;
  }
  est.progresso = null; render();
}
async function acaoMapaBaixar(fase) {
  const est = mapaEstado.get(fase.id) || {};
  const controller = new AbortController();
  est.controller = controller; est.erro = null;
  est.progresso = { fase: 'planejando', feito: 0, total: 0 };
  mapaEstado.set(fase.id, est); render();
  try {
    const meta = await MapaOffline.baixarFase(fase, mapaDetalhe, {
      signal: controller.signal,
      aoProgresso: p => {
        est.progresso = p;
        const barra = document.getElementById('mapa-prog-' + fase.id);
        const txt = document.getElementById('mapa-txt-' + fase.id);
        if (barra && p.total) barra.style.width = Math.min(100, p.feito / p.total * 100) + '%';
        if (txt) txt.textContent = p.fase === 'planejando' ? 'Calculando o tamanho exato…' : `Baixando… ${mb(p.feito)} de ${mb(p.total)} (${n0(Math.min(100, p.feito / p.total * 100))}%)`;
      },
    });
    est.estimativa = null;
    aviso(`Mapa ${fase.nome} baixado (${mb(meta.bytes)}). Já está em uso no mapa.`);
    rota()?.usarMapaOffline();
  } catch (e) {
    est.erro = e.name === 'AbortError' ? 'Download cancelado. Nada foi guardado.' : 'Não consegui baixar: ' + e.message;
  }
  est.progresso = null; est.controller = null;
  MapaOffline.usoArmazenamento().then(u => { mapaUso = u; });
  render();
}
function irParaMapas() {
  setTimeout(() => document.getElementById('mapas-offline')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 80);
}

// ---------- FRONTEIRAS, PERMANÊNCIA E RESERVAS ----------
function telaFronteiras() {
  const r = rota();
  const aberta = entradaAberta(S.fronteiras);
  let o = `<p class="dj-nota" style="margin:0 4px 12px">Orientação geral para brasileiro em turismo: RG/CIN físico com menos de 10 anos ou passaporte (CNH não serve), permanência geral de 90 dias prorrogável. Regras mudam — confira perto de cada fronteira.</p>`;

  o += `<h2>Permanência</h2>`;
  if (aberta) {
    const p = permanencia(aberta, hoje());
    const cor = p.nivel === 'ok' ? 'var(--good)' : p.nivel === 'atencao' ? 'var(--warn)' : 'var(--bad)';
    o += `<section class="dj-card" style="border-left:4px solid ${cor}">
      <h3>${FLAG[aberta.pais] || ''} ${esc(aberta.pais)} — ${p.restantes < 0 ? 'permanência vencida' : `${p.restantes} ${p.restantes === 1 ? 'dia restante' : 'dias restantes'}`}</h3>
      <p style="margin:0">Entrou em ${dataBR(aberta.data)} · ${p.dias} dias concedidos · limite <b>${dataBR(p.limiteISO)}</b> · ${p.usados} ${p.usados === 1 ? 'dia usado' : 'dias usados'}.</p>
      ${p.nivel === 'atencao' ? '<p class="dj-nota">Faltam 15 dias ou menos: já vale planejar prorrogação ou saída.</p>' : ''}
      ${p.nivel === 'urgente' ? '<p class="dj-nota">Faltam 5 dias ou menos: prorrogue ou saia do país.</p>' : ''}
      ${p.nivel === 'vencido' ? '<p class="dj-nota">O prazo passou. Procure a migração do país para regularizar/prorrogar.</p>' : ''}
      <div class="dj-bts duas" style="margin-top:10px">
        <button class="dj-btn dj-p" data-act="fronteira-saida" data-id="${esc(aberta.id)}">Registrar saída</button>
        <button class="dj-btn" data-act="fronteira-editar" data-id="${esc(aberta.id)}">Editar entrada</button>
      </div></section>`;
  } else {
    o += `<section class="dj-card"><p style="margin:0">Nenhuma entrada em país registrada. Ao cruzar uma fronteira, registre aqui: o app conta os dias de permanência e avisa com 15 e 5 dias restantes.</p>
      <div class="dj-bts" style="margin-top:10px"><button class="dj-btn dj-p" data-act="fronteira-nova">Registrar entrada em país</button></div></section>`;
  }
  const historico = [...(S.fronteiras || [])].reverse();
  if (historico.length) {
    o += historico.map(e => {
      const p = permanencia(e, hoje());
      const detalhe = e.saida
        ? `${dataBR(e.data)} → ${dataBR(e.saida)} · ${p.usados} dias`
        : `desde ${dataBR(e.data)} · limite ${dataBR(p.limiteISO)}`;
      return `<div class="dj-check"><span class="dj-check-txt"><b>${FLAG[e.pais] || ''} ${esc(e.pais)}</b><br><small style="color:var(--muted)">${detalhe} · ${p.dias} dias concedidos</small></span>
        <button class="dj-btn" data-act="fronteira-editar" data-id="${esc(e.id)}">Editar</button>
        <button class="dj-check-x" data-act="fronteira-apagar" data-id="${esc(e.id)}" aria-label="Apagar registro da ${esc(e.pais)}">×</button></div>`;
    }).join('');
    if (aberta) o += `<div class="dj-bts"><button class="dj-btn" data-act="fronteira-nova">Registrar outra entrada</button></div>`;
  }

  o += `<h2>Reservas e agendamentos</h2>
    <p class="dj-nota" style="margin:0 4px 10px">Datas pelo cronograma atual (com seus dias editados). "Reservar em" é orientação de antecedência, não regra oficial.</p>`;
  for (const reserva of RESERVAS) {
    const registro = (S.reservas || []).find(x => x.id === reserva.id);
    const dataEst = r?.dataDaParada(reserva.parada);
    const est = estadoReserva(reserva, dataEst, hoje(), registro);
    const chip = est.status === 'feito' ? '<span class="dj-status dj-st-ok">feito ✓</span>'
      : est.status === 'reservar-agora' ? '<span class="dj-status dj-st-agora">reservar agora</span>'
      : est.status === 'aguardar' ? `<span class="dj-status">reservar em ${dataBR(est.reservarEmISO)}</span>`
      : '<span class="dj-status">sem data estimada</span>';
    o += `<section class="dj-card dj-reserva">
      <h3>${esc(reserva.titulo)} ${chip}</h3>
      <p style="margin:0">${esc(reserva.detalhe)}</p>
      <p class="dj-nota">Chegada estimada: <b>${dataBR(dataEst)}</b>${est.reservarEmISO && est.status !== 'feito' ? ` · reservar em torno de <b>${dataBR(est.reservarEmISO)}</b> (${reserva.antecedenciaDias} dias antes)` : ''}.</p>
      ${est.foraDeTemporada ? '<p class="dj-nota" style="color:var(--bad)"><b>Atenção:</b> pela data estimada, você chega fora da temporada do barco (1º/nov–30/abr). Reveja o ritmo antes da Carretera Austral.</p>' : ''}
      <div class="dj-bts" style="margin-top:10px"><button class="dj-btn ${registro?.feito ? '' : 'dj-p'}" data-act="reserva-toggle" data-id="${esc(reserva.id)}" aria-pressed="${!!registro?.feito}">${registro?.feito ? 'Desmarcar' : 'Marcar como feito'}</button></div>
    </section>`;
  }

  o += `<h2>Cartões por fronteira</h2>
    <p class="dj-nota" style="margin:0 4px 10px">Na ordem do trajeto, com a data estimada pelo cronograma. Confira as regras perto da viagem.</p>`;
  for (const f of FRONTEIRAS) {
    const dataEst = r?.dataDaParada(f.parada);
    o += `<section class="dj-card">
      <h3>${FLAG[f.de] || ''} ${esc(f.de)} → ${FLAG[f.para] || ''} ${esc(f.para)}</h3>
      <p class="dj-nota" style="margin:0 0 8px">${esc(f.trecho)} · km ${n0(f.km)} da rota · chegada estimada <b>${dataBR(dataEst)}</b></p>
      <ul style="margin:0;padding-left:18px">${f.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    </section>`;
  }
  return o;
}

function formFronteira(entrada = {}) {
  const novo = !entrada.id;
  pend = { fronteiraId: entrada.id || null };
  abrirSheet(`<h2>${novo ? 'Registrar entrada em país' : 'Editar entrada'}</h2>
    <form id="dj-f-fronteira" autocomplete="off">
    ${campo('País', `<select name="pais">${opcoes([...PAISES_ROTA, 'Brasil'], entrada.pais || paisSugerido())}</select>`)}
    <div class="dj-par">${campo('Data de entrada', `<input type="date" name="data" required value="${entrada.data || hoje()}">`)}
    ${campo('Dias concedidos', `<input name="dias" inputmode="numeric" value="${entrada.dias || PERMANENCIA_PADRAO_DIAS}">`, 'Padrão geral: 90. Confira o carimbo/registro.')}</div>
    ${campo('Data de saída (se já saiu)', `<input type="date" name="saida" value="${entrada.saida || ''}">`)}
    <p class="dj-erro" id="dj-erro"></p>
    <div class="dj-acoes"><button type="button" class="dj-btn" data-act="fechar">Cancelar</button><button class="dj-btn dj-p" type="submit">Salvar</button></div></form>`);
}
function enviarFronteira(ev) {
  ev.preventDefault();
  const f = ev.target, erro = $('#dj-erro');
  const data = f.elements.data.value, saida = f.elements.saida.value || null;
  const dias = Math.round(num(f.elements.dias.value));
  if (!data) { erro.textContent = 'Escolha a data de entrada.'; return; }
  if (!(dias > 0 && dias <= 366)) { erro.textContent = 'Dias concedidos fora do normal (1–366).'; return; }
  if (saida && saida < data) { erro.textContent = 'A saída não pode ser antes da entrada.'; return; }
  const id = pend?.fronteiraId;
  fecharSheet();
  salvarFronteira({ id: id || undefined, pais: f.elements.pais.value, data, dias, ...(saida ? { saida } : {}) });
  aviso('Entrada registrada.');
}
function formSaidaFronteira(id) {
  const e = (S.fronteiras || []).find(x => x.id === id); if (!e) return;
  pend = { fronteiraId: id };
  abrirSheet(`<h2>Saída da ${esc(e.pais)}</h2>
    <form id="dj-f-saida" autocomplete="off">
    ${campo('Data de saída', `<input type="date" name="saida" required value="${hoje()}">`, `Entrou em ${dataBR(e.data)}.`)}
    <p class="dj-erro" id="dj-erro"></p>
    <div class="dj-acoes"><button type="button" class="dj-btn" data-act="fechar">Cancelar</button><button class="dj-btn dj-p" type="submit">Registrar saída</button></div></form>`);
}

// ---------- folga até Ushuaia (cronograma vivo) ----------
// Progresso real para cruzar com o plano: km do Diário, km manual/GPS da
// tela Hoje ou última parada visitada — o maior deles, com a fonte dita.
// Dados de exemplo não contam como progresso, e posição marcada antes da
// saída (teste de GPS) também não: sem viagem começada, só o plano.
function progressoReal() {
  const r = rota(); if (!r) return null;
  const crono = r.cronograma();
  const stats = calcular(S);
  const dias = [...S.dias].sort((a, b) => a.data.localeCompare(b.data));
  const candidatos = [];
  if (!temExemplo() && stats.kmTotal > 0 && dias.length) {
    candidatos.push({ km: stats.kmTotal, data: dias[dias.length - 1].data, fonte: 'km acumulado do Diário' });
  }
  if (gps.pos?.km > 0) candidatos.push({ km: gps.pos.km, data: hoje(), fonte: 'GPS da tela Hoje', teste: true });
  else if (gps.kmManual > 0) candidatos.push({ km: gps.kmManual, data: hoje(), fonte: 'km informado na tela Hoje', teste: true });
  const visitado = r.ultimoKmVisitado();
  if (visitado > 0) candidatos.push({ km: visitado, data: hoje(), fonte: 'última parada marcada como visitada', teste: true });
  const uteis = candidatos.filter(c => !(c.teste && c.data < crono.start));
  if (!uteis.length) return null;
  const melhor = uteis.reduce((a, b) => (b.km > a.km ? b : a));
  const primeira = dias.length && !temExemplo() ? dias[0].data : null;
  const inicio = primeira && primeira < crono.start ? primeira : crono.start;
  const diasDecorridos = Math.max(1, difDias(inicio, melhor.data));
  return { km: melhor.km, dataReferenciaISO: melhor.data, diasDecorridos, fonte: melhor.fonte };
}
function folgaAtual() {
  const r = rota(); if (!r) return null;
  const c = r.cronograma();
  return avaliarFolga({
    plano: {
      dataUshuaiaISO: c.dataUshuaia, kmUshuaia: c.kmUshuaia,
      diaDoKm: km => diaPlanejadoDoKm(c.paradas, c.at, km),
    },
    real: progressoReal(),
    hojeISO: hoje(),
  });
}
const dataBR = iso => iso ? dataLonga(iso) : '—';
function cartaoFolgaHTML() {
  const f = folgaAtual();
  if (!f) return '';
  const num = (l, v) => `<div class="num"><div class="l">${l}</div><div class="v">${v}</div></div>`;
  let nums = num('Ushuaia pelo plano', dataBR(f.plano.dataUshuaiaISO))
    + num('Limite seguro', dataBR(f.limiteISO))
    + num('Folga do plano', `${f.plano.folgaLimiteDias} dias`);
  if (f.temReal) {
    nums += num('Ushuaia no seu ritmo', dataBR(f.dataRitmoRealISO))
      + num('Ushuaia voltando ao plano', dataBR(f.dataRitmoPlanoISO))
      + num(f.folgaPlanoDias >= 0 ? 'Adiantado vs plano' : 'Atrasado vs plano', `${Math.abs(f.folgaPlanoDias)} dias`)
      + num('Folga até o limite', `${f.folgaLimiteDias} dias`)
      + num('Seu ritmo real', `${n1(f.ritmoRealKmDia)} km/dia`)
      + num('Faltam até Ushuaia', `${n0(f.faltamKm)} km`);
  }
  return `<section class="folga ${f.semaforo}" aria-label="Folga até Ushuaia">
    <h3><span class="sinal" aria-hidden="true"></span>Folga até Ushuaia</h3>
    <p>${esc(f.explicacao)}</p>
    <div class="nums">${nums}</div>
    <p class="fonte">${f.temReal
      ? `Posição pelo ${esc(f.fonte)}: km ${n0(f.kmReal)} em ${dataBR(f.dataReferenciaISO)}, ${f.diasDecorridos} dias desde a saída. Ritmo real conta dias parados.`
      : 'Sem progresso real registrado ainda: isto é só o plano de referência do cronograma (com os dias parados que você editou).'}
    Limite seguro: começo de abril de 2028 — Torres del Paine é época boa até março e Ushuaia até abril.</p>
  </section>`;
}
// A aba Cronograma da rota tem um espaço reservado para este cartão.
function preencherFolga() {
  const el = document.getElementById('folga-crono');
  if (el) el.innerHTML = cartaoFolgaHTML();
}

// ---------- permanência: alerta ----------
function bannerPermanencia() {
  const aberta = entradaAberta(S.fronteiras);
  if (!aberta) return '';
  const p = permanencia(aberta, hoje());
  if (p.nivel === 'ok') return '';
  const txt = p.nivel === 'vencido'
    ? `<b>Permanência vencida na ${esc(aberta.pais)}</b> há ${-p.restantes} ${-p.restantes === 1 ? 'dia' : 'dias'} (limite era ${dataBR(p.limiteISO)}). Procure a migração para prorrogar ou saia do país.`
    : `<b>${p.restantes} ${p.restantes === 1 ? 'dia restante' : 'dias restantes'} na ${esc(aberta.pais)}</b> (limite ${dataBR(p.limiteISO)}). ${p.nivel === 'urgente' ? 'Prorrogue ou planeje a saída agora.' : 'Já vale planejar prorrogação ou saída.'}`;
  return `<div class="dj-banner ${p.nivel === 'vencido' || p.nivel === 'urgente' ? 'dj-banner-erro' : ''}" role="alert"><span>${txt}</span><button class="dj-btn" data-act="ir-fronteiras">Ver</button></div>`;
}

// ---------- desenho ----------
// Cada seção tem seu contêiner no aside; o mapa (Leaflet) fica fora da área
// re-renderizada, então trocar de seção não destrói nem redesenha o mapa.
const CONTAINER = { hoje: 'sec-hoje', diario: 'sec-diario', gastos: 'sec-gastos', mais: 'sec-mais' };
function subAbasDiario() {
  const abas = [['painel', 'Painel'], ['dias', 'Dias'], ['graficos', 'Gráficos'], ['fronteiras', 'Fronteiras']];
  return `<div class="dj-chips" role="tablist" aria-label="Seções do diário">${abas.map(([k, nome]) =>
    `<button class="dj-chip" data-act="sub-aba" data-aba="${k}" aria-pressed="${aba === k}">${nome}</button>`).join('')}</div>`;
}
function render() {
  st = calcular(S);
  const el = document.getElementById(CONTAINER[secao]);
  if (!el) return;
  if (secao === 'hoje') el.innerHTML = telaHoje();
  else if (secao === 'gastos') el.innerHTML = bannerErro() + telaGastos();
  else if (secao === 'mais') el.innerHTML = bannerErro() + telaMais();
  else el.innerHTML = subAbasDiario() + (aba === 'dias' ? bannerErro() + telaDias() : aba === 'graficos' ? telaGraficos() : aba === 'fronteiras' ? bannerErro() + telaFronteiras() : telaPainel());
  el.querySelectorAll('[data-fim]').forEach(e => { e.scrollLeft = e.scrollWidth; });
}
let quer = false;
function pedirRender() { if (quer) return; quer = true; requestAnimationFrame(() => { quer = false; render(); }); }

function mostrar(novaSecao) {
  secao = novaSecao;
  render();
}

// ---------- eventos (na raiz do diário: aside + overlays) ----------
async function aoClicar(ev) {
  const t = ev.target.closest('[data-act],[data-t]');
  if (!t || !t.closest('.dj')) return;
  if (t.dataset.t != null && !t.dataset.act) { const l = t.closest('.dj-card')?.querySelector('.dj-leitura'); if (l) l.textContent = t.dataset.t; return; }
  const id = t.dataset.id;
  switch (t.dataset.act) {
    case 'sub-aba': aba = t.dataset.aba; render(); break;
    case 'ir-hoje': window.__app?.mostrar('hoje'); break;
    case 'ir-rota': window.__app?.mostrar('rota'); break;
    case 'tentar-gravar': { const ok = await salvarAgora(); aviso(ok ? 'Gravado.' : 'Ainda não consegui gravar. Libere espaço no aparelho.'); render(); break; }
    case 'gps': usarGPS(); break;
    case 'gps-seguir': alternarSeguir(); break;
    case 'gps-limpar': gps.pos = null; gps.kmManual = null; gps.erro = ''; rota()?.limparPosicao(); render(); break;
    case 'ver-parada': window.__app?.mostrar('rota'); rota()?.irParaParada(id); break;
    case 'registrar-dia-hoje': {
      const r = rota(); const km = kmHoje();
      const info = r ? ateProximaParada({ perfil: r.dados.perfil, paradas: r.paradasNaRota, etapas: r.dados.etapas }, km) : {};
      formDia({ data: hoje(), de: info.anterior?.nome || '', para: info.proxima?.nome || '', pais: paisSugerido() });
      break;
    }
    case 'ir-fronteiras': aba = 'fronteiras'; window.__app?.mostrar('diario'); break;
    case 'fronteira-nova': formFronteira(); break;
    case 'fronteira-editar': formFronteira((S.fronteiras || []).find(x => x.id === id) || {}); break;
    case 'fronteira-saida': formSaidaFronteira(id); break;
    case 'fronteira-apagar': confirmar('Apagar este registro?', 'O histórico de entrada/saída deste país some do app.', 'Apagar', 'fronteira-apagar-ok', id); break;
    case 'fronteira-apagar-ok': fecharSheet(); apagarFronteira(id); aviso('Registro apagado.'); break;
    case 'reserva-toggle': {
      const atual = (S.reservas || []).find(x => x.id === id);
      salvarReserva({ id, feito: !atual?.feito, atualizadoEm: new Date().toISOString() });
      aviso(!atual?.feito ? 'Reserva marcada como feita.' : 'Reserva desmarcada.');
      break;
    }
    case 'mapa-detalhe': mapaDetalhe = +t.dataset.z || ZOOM_COMPLETO; render(); break;
    case 'mapa-estimar': { const f = FASES_MAPA.find(x => x.id === id); if (f) acaoMapaEstimativa(f); break; }
    case 'mapa-baixar': { const f = FASES_MAPA.find(x => x.id === id); if (f) acaoMapaBaixar(f); break; }
    case 'mapa-cancelar': mapaEstado.get(id)?.controller?.abort(); break;
    case 'mapa-apagar': confirmar('Apagar este mapa baixado?', 'Os tiles desta fase somem do aparelho. Dá para baixar de novo quando tiver internet.', 'Apagar', 'mapa-apagar-ok', id); break;
    case 'mapa-apagar-ok': fecharSheet(); MapaOffline.apagarPacote(id).then(() => { aviso('Pacote apagado.'); render(); }); break;
    case 'mapa-usar': rota()?.usarMapaOffline(); window.__app?.mostrar('rota'); aviso('Mapa offline em uso.'); break;
    case 'check-sugestoes': for (const [categoria, texto] of SUGESTOES_CHECKLIST) salvarChecklistItem({ texto, categoria, feito: false }); aviso('Sugestões adicionadas.'); break;
    case 'check-toggle': { const item = (S.checklist || []).find(x => x.id === id); if (item) salvarChecklistItem({ ...item, feito: !item.feito }); break; }
    case 'check-apagar': apagarChecklistItem(id); break;
    case 'tema': {
      const ordem = ['escuro', 'claro', 'auto'];
      aplicarTema(ordem[(ordem.indexOf(temaAtual()) + 1) % 3]);
      aviso('Tema: ' + rotuloTema());
      render();
      break;
    }
    case 'padrao-novo': salvarCfg({ ...PADRAO_VIAGEM }); rota()?.aplicarPadraoNovo(); aviso('Padrão novo adotado: saída 20/1/2027, 60 km/dia, meta de 26.545 km.'); break;
    case 'fab': secao === 'gastos' ? formGasto() : formDia(); break;
    case 'novo-dia': formDia(); break;
    case 'novo-gasto': formGasto(); break;
    case 'importar': $('#dj-arq').value = ''; $('#dj-arq').click(); break;
    case 'imp-form': $('#dj-arq1').value = ''; $('#dj-arq1').click(); break;
    case 'dia': detalheDia(id); break;
    case 'editar-dia': formDia(S.dias.find(d => d.id === id)); break;
    case 'apagar-dia': confirmar('Apagar este dia?', 'Isso não dá para desfazer.', 'Apagar', 'apagar-dia-ok', id); break;
    case 'apagar-dia-ok': fecharSheet(); apagarDia(id); aviso('Dia apagado.'); break;
    case 'gasto': detalheGasto(id); break;
    case 'editar-gasto': { const g = S.gastos.find(x => x.id === id); formGasto(g); pend.id = id; break; }
    case 'apagar-gasto': confirmar('Apagar este gasto?', 'Isso não dá para desfazer.', 'Apagar', 'apagar-gasto-ok', id); break;
    case 'apagar-gasto-ok': fecharSheet(); apagarGasto(id); aviso('Gasto apagado.'); break;
    case 'fcat': filtroCat = t.dataset.c; render(); break;
    case 'nova-peca': formPeca(); break;
    case 'peca': formPeca(S.pecas.find(p => p.id === id)); break;
    case 'apagar-peca': fecharSheet(); apagarPeca(id); break;
    case 'cfg': formCfg(); break;
    case 'exp-backup': fazerBackup(); break;
    case 'imp-backup': $('#dj-arqbk').value = ''; $('#dj-arqbk').click(); break;
    case 'restaurar': restaurarBackup(t.dataset.modo); break;
    case 'csv-dias': exportarCSV('dias'); break;
    case 'csv-gastos': exportarCSV('gastos'); break;
    case 'exemplo': carregarExemplo(); secao = 'diario'; aba = 'painel'; window.__app?.mostrar('diario'); break;
    case 'limpar-exemplo': apagarExemplo(); aviso('Exemplo apagado.'); break;
    case 'fechar': fecharSheet(); break;
  }
}
function aoEnviar(ev) {
  if (!ev.target.closest('.dj')) return;
  const id = ev.target.id;
  if (id === 'dj-f-dia') enviarDia(ev);
  else if (id === 'dj-f-gasto') enviarGasto(ev);
  else if (id === 'dj-f-cfg') enviarCfg(ev);
  else if (id === 'dj-f-peca') enviarPeca(ev);
  else if (id === 'dj-f-fronteira') enviarFronteira(ev);
  else if (id === 'dj-f-saida') {
    ev.preventDefault();
    const saida = ev.target.elements.saida.value;
    const entrada = (S.fronteiras || []).find(x => x.id === pend?.fronteiraId);
    if (!entrada || !saida) return;
    if (saida < entrada.data) { $('#dj-erro').textContent = 'A saída não pode ser antes da entrada.'; return; }
    fecharSheet(); salvarFronteira({ ...entrada, saida }); aviso(`Saída da ${entrada.pais} registrada.`);
  }
  else if (id === 'dj-f-check') {
    ev.preventDefault();
    const texto = ev.target.elements.texto.value.trim();
    if (texto) salvarChecklistItem({ texto, categoria: ev.target.elements.categoria.value, feito: false });
  } else if (id === 'dj-f-km') {
    ev.preventDefault();
    const v = num(ev.target.elements.km.value);
    const max = rota()?.dados.regiao.km || 26545;
    if (Number.isFinite(v) && v >= 0 && v <= max) { gps.kmManual = v; gps.pos = null; gps.erro = ''; rota()?.limparPosicao(); }
    else gps.erro = `Informe um km entre 0 e ${n0(max)}.`;
    render();
  }
}
function aoDigitar(ev) {
  const f = ev.target.form; if (!f || f.id !== 'dj-f-gasto') return;
  if (ev.target.name === 'brl') pend.gBrlManual = true;
  if (ev.target.name === 'valor' || ev.target.name === 'moeda') { if (ev.target.name === 'moeda') pend.gBrlManual = false; ajustarBRL(); }
}
function aoTrocar(ev) { // trocar o país do gasto sugere a moeda daquele país
  const f = ev.target.form;
  if (f && f.id === 'dj-f-gasto' && ev.target.name === 'pais') { f.elements.moeda.value = MOEDA_PAIS[ev.target.value] || 'BRL'; pend.gBrlManual = false; ajustarBRL(); }
}

export function iniciarDiario() {
  aplicarTema(temaAtual());
  const aside = document.getElementById('aside');
  const overlays = document.getElementById('dj-overlays');
  for (const raiz of [aside, overlays]) {
    if (!raiz) continue;
    raiz.addEventListener('click', aoClicar);
    raiz.addEventListener('submit', aoEnviar);
    raiz.addEventListener('input', aoDigitar);
    raiz.addEventListener('change', aoTrocar);
  }
  $('#dj-arq').addEventListener('change', e => importarLista([...e.target.files]));
  $('#dj-arq1').addEventListener('change', e => importarNoForm(e.target.files[0]));
  $('#dj-arqbk').addEventListener('change', async e => { const f = e.target.files[0]; if (f) escolherModoBackup(await f.text()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) salvarAgora(); });
  window.addEventListener('pagehide', salvarAgora);
  aoMudar(pedirRender);
  aoErroGravar(() => pedirRender());
  window.__diario = { voltar, mostrar, render, preencherFolga, irParaMapas, progressoReal };
  MapaOffline.aoMudarPacotes(() => { if (secao === 'mais') render(); });
  MapaOffline.usoArmazenamento().then(u => { mapaUso = u; if (secao === 'mais') render(); });
  render();
  carregar().then(render);
}
