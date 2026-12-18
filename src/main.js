// App unificado: Rotas de Bike (mapa/paradas/cronograma, em src/app.html)
// + Diário da Viagem (Hoje/Diário/Gastos/Mais, em src/diario).
// A navegação troca de seção sem destruir o mapa Leaflet.
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/figtree';
import '@fontsource-variable/jetbrains-mono';
import './diario/style.css';
import { iniciarNativo } from './native.js';
import { iniciarDiario } from './diario/main.js';
import * as MapaOffline from './mapa-camada.js';

const SECOES = ['rota', 'hoje', 'diario', 'gastos', 'mais'];
const TITULOS = {
  rota: null, // o título da rota muda com o estado/país (renderHeader)
  hoje: 'Hoje na <span>estrada</span>',
  diario: 'Diário da <span>viagem</span>',
  gastos: 'Gastos da <span>viagem</span>',
  mais: 'Mais <span>coisas</span>',
};
let secao = 'rota';
let tituloRota = null;

function mostrar(nova) {
  if (!SECOES.includes(nova)) nova = 'rota';
  const h1 = document.getElementById('h1');
  if (secao === 'rota' && nova !== 'rota') tituloRota = h1.innerHTML;
  secao = nova;
  document.body.dataset.secao = nova;
  document.getElementById('stop-sheet')?.classList.remove('on');
  document.querySelectorAll('#nav [data-secao]').forEach(b => {
    if (b.dataset.secao === nova) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  for (const s of SECOES) {
    const el = document.getElementById('sec-' + s);
    if (el) el.hidden = s !== nova;
  }
  if (nova === 'rota') {
    if (tituloRota) h1.innerHTML = tituloRota;
    // o mapa pode ter mudado de tamanho enquanto estava escondido (celular)
    window.dispatchEvent(new Event('resize'));
  setTimeout(() => window.__rota?.redimensionar?.(), 60);
  } else {
    h1.innerHTML = TITULOS[nova];
    window.__diario?.mostrar(nova);
    if (nova === 'hoje') window.dispatchEvent(new Event('resize'));
  setTimeout(() => window.__rota?.redimensionar?.(), 60);
  }
  const secEl = document.getElementById('sec-' + nova);
  if (secEl) secEl.scrollTop = 0;
}

document.getElementById('nav').addEventListener('click', ev => {
  const b = ev.target.closest('[data-secao]');
  if (b) mostrar(b.dataset.secao);
});

// Botão voltar do Android: sheet do diário → seção → parada/busca/aba/escopo da rota.
window.__app = {
  mostrar,
  secaoAtual: () => secao,
  voltar() {
    if (window.__diario?.voltar()) return true;
    if (secao !== 'rota') { mostrar('rota'); return true; }
    return window.__rota?.voltar() || false;
  },
};

document.body.dataset.secao = 'rota';
// Ponte do mapa offline: o mapa da rota (app.html) pede a camada de tiles
// baixados por aqui; os pacotes carregam do IndexedDB sem travar a abertura.
window.__mapaOffline = MapaOffline;
iniciarDiario();
MapaOffline.carregarPacotes();
iniciarNativo();
