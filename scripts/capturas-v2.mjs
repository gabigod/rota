// Capturas celular das telas novas/alteradas (sufixo -v2): cronograma vivo
// com folga, dias parados editáveis, fronteiras/reservas e mapas offline.
// Semeia um diário adiantado em relação ao plano, uma entrada na Bolívia com
// 10 dias restantes, uma reserva feita e dias editados em Salvador/Cusco.
// Uso: npm run build && node scripts/capturas-v2.mjs
// (a tela de mapas calcula o tamanho exato da Patagônia: precisa de internet)
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.xml': 'application/xml', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const servidor = createServer(async (req, res) => {
  try {
    let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (caminho === '/') caminho = '/index.html';
    const dados = await readFile(join('dist', caminho));
    res.writeHead(200, { 'content-type': TIPOS[extname(caminho)] || 'application/octet-stream' });
    res.end(dados);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(ok => servidor.listen(0, ok));
const url = `http://127.0.0.1:${servidor.address().port}/`;

// Em ambientes com proxy (https_proxy no ambiente), o Chromium precisa dele
// para alcançar a internet; fora deles, abre direto.
const proxyEnv = process.env.https_proxy || process.env.HTTPS_PROXY;
const proxy = proxyEnv ? (() => {
  const u = new URL(proxyEnv);
  return { server: u.origin, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password), bypass: '127.0.0.1,localhost' };
})() : undefined;
const navegador = await chromium.launch(proxy ? { proxy } : {});
const erros = [];
const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
await ctx.addInitScript(() => {
  localStorage.setItem('tema-v1', 'escuro');
  localStorage.setItem('mapa-base-v2', 'off');
  localStorage.setItem('cfg-viagem-v1', JSON.stringify({
    start: '2027-01-20', pace: 60, rest: 0.6, stay: 'main',
    paradas: { salvador: 3, cusco: 6 },
  }));
});

// Ponte de rede opcional (MAPA_PONTE_REDE=1): em ambientes onde o Chromium
// não alcança a internet (proxy do sandbox), as requisições ao Protomaps
// são cumpridas pelo Node. Sem a variável, o navegador busca direto — que é
// o comportamento real no celular. O CORS do Protomaps foi conferido à parte.
async function ponteRede(ctx) {
  if (!process.env.MAPA_PONTE_REDE) return;
  await ctx.route(/protomaps\.(com|dev)/, async rotaReq => {
    const req = rotaReq.request();
    const headers = {};
    if (req.headers().range) headers.Range = req.headers().range;
    try {
      const r = await fetch(req.url(), { headers });
      const body = Buffer.from(await r.arrayBuffer());
      const respHeaders = { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'access-control-allow-origin': '*' };
      if (r.headers.get('content-range')) respHeaders['content-range'] = r.headers.get('content-range');
      await rotaReq.fulfill({ status: r.status, headers: respHeaders, body });
    } catch (e) {
      await rotaReq.abort();
    }
  });
}
await ponteRede(ctx);
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
page.on('pageerror', e => erros.push(String(e)));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

// semeia o diário direto no IndexedDB e recarrega
await page.evaluate(async () => {
  const dias = [];
  const ini = new Date(Date.UTC(2027, 0, 20));
  for (let i = 0; i < 80; i++) {
    const d = new Date(ini.getTime() + i * 864e5).toISOString().slice(0, 10);
    const descanso = i % 7 === 6;
    dias.push({
      id: 'seed-' + i, data: d, km: descanso ? 0 : 62, min: descanso ? 0 : 300,
      subida: descanso ? 0 : 700, vmax: descanso ? 0 : 42, pais: 'Brasil',
      de: '', para: '', pernoite: 'barraca', clima: 'Sol', nota: '', fonte: 'manual',
    });
  }
  const entradaBO = new Date(Date.now() - 80 * 864e5).toISOString().slice(0, 10);
  const estado = {
    v: 1,
    cfg: { nome: 'Tem', inicio: '2027-01-20', metaKm: 26545, diasPlanejados: 597, odometro: 0, pais: 'Bolívia', taxas: {}, ultimoBackup: new Date().toISOString() },
    dias, gastos: [], pecas: [], checklist: [],
    fronteiras: [{ id: 'seed-bo', pais: 'Bolívia', data: entradaBO, dias: 90 }],
    reservas: [{ id: 'machu-picchu-ingresso', feito: true }],
  };
  await new Promise((ok, erro) => {
    const r = indexedDB.open('diario-viagem', 1);
    r.onsuccess = () => {
      const t = r.result.transaction('kv', 'readwrite');
      t.objectStore('kv').put(estado, 'estado');
      t.oncomplete = ok; t.onerror = () => erro(t.error);
    };
    r.onerror = () => erro(r.error);
  });
});
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(900);

const foto = async nome => { await page.screenshot({ path: `capturas/${nome}.png` }); console.log('capturas/' + nome + '.png'); };
const ir = async secao => { await page.click(`#nav [data-secao="${secao}"]`); await page.waitForTimeout(650); };

// cronograma vivo: folga + dias editados
await page.click('#tab-crono');
await page.waitForTimeout(700);
await page.evaluate(() => document.querySelector('.folga')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(400);
await foto('celular-cronograma-v2');

// dias parados editáveis no cartão da parada (Cusco editado para 6)
await page.click('#tab-paradas');
await page.waitForTimeout(400);
await page.evaluate(() => document.querySelector('[data-id="cusco"].row')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(300);
await page.click('[data-id="cusco"].row');
await page.waitForTimeout(700);
await page.evaluate(() => document.querySelector('.dias-edit')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(300);
await foto('celular-parada-dias-v2');

// painel com folga e alerta de permanência
await ir('diario');
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(400);
await foto('celular-painel-folga-v2');

// fronteiras e reservas
await page.click('[data-aba="fronteiras"]');
await page.waitForTimeout(650);
await foto('celular-fronteiras-v2');
await page.evaluate(() => [...document.querySelectorAll('h2')].find(h => h.textContent.includes('Reservas'))?.scrollIntoView());
await page.waitForTimeout(400);
await foto('celular-reservas-v2');

// mapas offline: calcula o tamanho exato da Patagônia (completo, z14)
await ir('mais');
await page.evaluate(() => document.getElementById('mapas-offline')?.scrollIntoView());
await page.waitForTimeout(400);
const cartaoPatagonia = page.locator('.dj-mapa-fase', { hasText: 'Patagônia' });
await cartaoPatagonia.locator('[data-act="mapa-estimar"]').click();
await page.waitForFunction(
  () => [...document.querySelectorAll('.dj-mapa-fase')].some(c => c.textContent.includes('Patagônia') && c.textContent.includes('Tamanho exato')),
  null, { timeout: 60000 });
await cartaoPatagonia.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await foto('celular-mapas-offline-v2');

await navegador.close();
servidor.close();
if (erros.length) { console.log('\nERROS DE CONSOLE:'); [...new Set(erros)].forEach(e => console.log(' -', e)); process.exitCode = 1; }
else console.log('\nsem erros de console');
