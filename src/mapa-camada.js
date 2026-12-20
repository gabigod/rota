// Pacotes de mapa offline no aparelho: armazenamento (IndexedDB), download
// por fase e a camada Leaflet que desenha os tiles vetoriais baixados.
//
// O núcleo (corredor, PMTiles, planejamento/download) fica em
// src/mapa-offline.js; aqui ficam as partes de navegador: IndexedDB,
// Protomaps (renderização vetorial no Leaflet) e a ponte window.__mapaOffline
// que o mapa da rota (src/app.html) usa para trocar a base para "Offline".
import { PMTiles } from 'pmtiles';
import { leafletLayer } from 'protomaps-leaflet';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import {
  FASES_MAPA, faixaKmDaFase, corredorTiles, planejarExtracao, baixarPacote,
  fetchRangeHttp, buildMaisRecente, ZOOM_MIN,
} from './mapa-offline.js';

const DB = 'mapas-offline', ST = 'pacotes';
let dbp = null;
function abrir() {
  if (!dbp) dbp = new Promise((ok, erro) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
  return dbp;
}
async function idb(op, arg) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const t = db.transaction(ST, op === 'get' || op === 'getAll' ? 'readonly' : 'readwrite');
    const q = op === 'getAll' ? t.objectStore(ST).getAll()
      : op === 'get' ? t.objectStore(ST).get(arg)
      : op === 'put' ? t.objectStore(ST).put(arg.valor, arg.chave)
      : t.objectStore(ST).delete(arg);
    q.onsuccess = () => ok(q.result);
    q.onerror = () => erro(q.error);
    t.onerror = () => erro(t.error);
  });
}

// Cache em memória: faseId -> { blob, meta }
const pacotes = new Map();
const ouvintes = new Set();
export const aoMudarPacotes = fn => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
const avisar = () => ouvintes.forEach(f => f());

export async function carregarPacotes() {
  try {
    const todos = await idb('getAll');
    pacotes.clear();
    for (const p of todos || []) if (p?.meta?.fase) pacotes.set(p.meta.fase, p);
  } catch (e) {
    console.error('Mapas offline: não consegui ler os pacotes', e);
  }
  avisar();
  window.__rota?.reaplicarBase?.();
  return listarPacotes();
}

export const listarPacotes = () => [...pacotes.values()].map(p => p.meta);
export const pacoteDaFase = faseId => pacotes.get(faseId)?.meta || null;
export const temPacotes = () => pacotes.size > 0;

async function salvarPacote(blob, meta) {
  await idb('put', { chave: meta.fase, valor: { blob, meta } });
  pacotes.set(meta.fase, { blob, meta });
  try { navigator.storage?.persist?.(); } catch { /* sem problema */ }
  avisar();
  window.__rota?.reaplicarBase?.();
}

export async function apagarPacote(faseId) {
  await idb('delete', faseId);
  pacotes.delete(faseId);
  avisar();
  window.__rota?.reaplicarBase?.();
}

export async function usoArmazenamento() {
  try {
    const e = await navigator.storage?.estimate?.();
    return e ? { usado: e.usage || 0, cota: e.quota || 0 } : null;
  } catch { return null; }
}

// ---------- estimativa e download por fase ----------
// O plano (tamanho exato) fica guardado para o download reusar sem andar
// pelos diretórios de novo.
const planos = new Map(); // `${faseId}:${zMax}` -> { plano, corredor, build }
let buildCache = null;

// No APK, os Range vão pela rede nativa (CapacitorHttp): o servidor do
// Protomaps não manda CORS e o fetch do WebView é bloqueado. Na web, null
// = fetch normal. Timeout de leitura generoso: grupo de até 8 MB em
// internet lenta de estrada.
const httpNativo = Capacitor.isNativePlatform()
  ? (url, headers) => CapacitorHttp.get({
      url, headers, responseType: 'arraybuffer',
      connectTimeout: 30000, readTimeout: 300000,
    })
  : null;

async function preparar(fase, zMax, { signal, aoProgresso } = {}) {
  const chave = `${fase.id}:${zMax}`;
  if (planos.has(chave)) return planos.get(chave);
  const dados = window.__rota?.dados;
  if (!dados) throw new Error('A rota ainda não carregou.');
  if (!buildCache) buildCache = await buildMaisRecente();
  const [kmA, kmB] = faixaKmDaFase(fase, dados.ufs);
  const corredor = corredorTiles(dados.perfil, kmA, kmB, { zMin: ZOOM_MIN, zMax });
  const plano = await planejarExtracao({
    fetchRange: fetchRangeHttp(buildCache.url, signal, httpNativo),
    ids: corredor.ids, signal, aoProgresso,
  });
  const pronto = { plano, corredor, build: buildCache, kmA, kmB };
  planos.set(chave, pronto);
  return pronto;
}

export async function estimarFase(fase, zMax, opcoes = {}) {
  const { plano, corredor, build } = await preparar(fase, zMax, opcoes);
  return {
    bytes: plano.bytesEstimados,
    tiles: plano.tilesEncontrados,
    tilesPedidos: plano.tilesPedidos,
    porZoom: corredor.porZoom,
    build: build.chave,
  };
}

export async function baixarFase(fase, zMax, { signal, aoProgresso } = {}) {
  const { plano, corredor, build, kmA, kmB } = await preparar(fase, zMax, { signal, aoProgresso });
  const { blob, bytes } = await baixarPacote({
    fetchRange: fetchRangeHttp(build.url, signal, httpNativo),
    plano,
    bbox: corredor.bbox,
    zMin: ZOOM_MIN,
    zMax,
    metadata: {
      name: `Rotas de Bike — ${fase.nome} (corredor da rota, z${ZOOM_MIN}–${zMax})`,
      attribution: '© OpenStreetMap contributors · Protomaps',
      description: `Tiles vetoriais do corredor da rota entre os km ${kmA} e ${kmB}, extraídos do build ${build.chave} do Protomaps (dados OpenStreetMap, ODbL).`,
      generator: 'rotas-de-bike mapa-offline',
    },
    signal,
    aoProgresso,
  });
  const meta = {
    fase: fase.id, nome: fase.nome, zMax, bytes,
    tiles: plano.tilesEncontrados, build: build.chave,
    baixadoEm: new Date().toISOString(),
  };
  await salvarPacote(blob, meta);
  return meta;
}

export { FASES_MAPA };

// ---------- camada Leaflet ----------
// Fonte PMTiles lendo fatias do Blob guardado: nenhum acesso à rede.
class FonteBlob {
  constructor(blob, chave) { this.blob = blob; this.chave = chave; }
  getKey() { return this.chave; }
  async getBytes(offset, length) {
    const data = await this.blob.slice(offset, offset + length).arrayBuffer();
    return { data, etag: undefined };
  }
}

// Grupo de camadas (uma por pacote) ou null se nada foi baixado.
// Preto AMOLED usa o flavor "black" do Protomaps; claro usa "light".
export function criarCamada(L, escuro) {
  if (!pacotes.size) return null;
  const camadas = [...pacotes.values()].map(({ blob, meta }) => {
    const pm = new PMTiles(new FonteBlob(blob, 'pacote-' + meta.fase));
    return leafletLayer({
      url: pm,
      flavor: escuro ? 'black' : 'light',
      lang: 'pt',
      maxDataZoom: meta.zMax,
      minZoom: ZOOM_MIN,
      maxNativeZoom: meta.zMax,
      maxZoom: 19,
      attribution: '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://protomaps.com">Protomaps</a> (offline)',
    });
  });
  return L.layerGroup(camadas);
}
