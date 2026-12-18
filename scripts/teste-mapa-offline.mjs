// Teste de verdade do mapa offline:
//   1. serve o dist/ e baixa o pacote essencial (z8–12) da Patagônia pela UI
//      (extração do build diário do Protomaps via Range, corredor da rota);
//   2. confere o mapa desenhando os tiles baixados em Ushuaia;
//   3. corta a rede externa, navega para El Calafate (área nunca vista) e
//      confere que os tiles vêm do pacote guardado, sem nenhuma requisição
//      externa;
//   4. apaga o pacote pela UI.
// Gera capturas/celular-mapas-baixados-v2.png, celular-mapa-offline-v2.png e
// celular-mapa-offline-sem-rede-v2.png.
// Uso: npm run build && node scripts/teste-mapa-offline.mjs  (precisa de internet no passo 1)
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
await page.waitForTimeout(900);

// 1. baixa a Patagônia essencial pela UI
await page.click('#nav [data-secao="mais"]');
await page.waitForTimeout(600);
await page.evaluate(() => document.getElementById('mapas-offline')?.scrollIntoView());
await page.click('[data-act="mapa-detalhe"][data-z="12"]');
await page.waitForTimeout(300);
const cartao = page.locator('.dj-mapa-fase', { hasText: 'Patagônia' });
await cartao.scrollIntoViewIfNeeded();
const t0 = Date.now();
await cartao.locator('[data-act="mapa-baixar"]').click();
await page.waitForFunction(
  () => [...document.querySelectorAll('.dj-mapa-fase')].some(c => c.textContent.includes('Patagônia') && c.textContent.includes('Baixado ✓')),
  null, { timeout: 240000 });
console.log(`download Patagônia essencial: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
const textoCartao = await cartao.innerText();
console.log(textoCartao.split('\n').slice(0, 4).join(' | '));
await cartao.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.screenshot({ path: 'capturas/celular-mapas-baixados-v2.png' });
console.log('capturas/celular-mapas-baixados-v2.png');

// 2. mapa com os tiles baixados em Ushuaia (base trocou sozinha para Offline)
await page.click('#nav [data-secao="rota"]');
await page.waitForTimeout(600);
const base = await page.evaluate(() => window.__rota.baseAtual());
console.log('base do mapa depois do download:', base);
await page.evaluate(() => { window.scrollTo(0, 0); window.__rota.mostrarPosicao(-54.8019, -68.3030, 10); }); // Ushuaia
await page.waitForTimeout(2500);
await page.screenshot({ path: 'capturas/celular-mapa-offline-v2.png' });
console.log('capturas/celular-mapa-offline-v2.png');

// 3. corta a rede externa e navega para uma área nunca vista (El Calafate)
let externas = 0;
await ctx.route('**/*', rotaReq => {
  const u = rotaReq.request().url();
  if (u.startsWith('http://127.0.0.1') || u.startsWith('data:') || u.startsWith('blob:')) return rotaReq.continue();
  externas++;
  return rotaReq.abort();
});
await page.evaluate(() => { window.scrollTo(0, 0); window.__rota.mostrarPosicao(-50.3379, -72.2648, 10); }); // El Calafate
await page.waitForTimeout(3000);
const tiles = await page.evaluate(() => {
  const canvases = [...document.querySelectorAll('#map canvas.leaflet-tile')];
  let coloridos = 0;
  for (const c of canvases) {
    try {
      const ctx2d = c.getContext('2d');
      const dados = ctx2d.getImageData(0, 0, c.width, c.height).data;
      const cores = new Set();
      for (let i = 0; i < dados.length; i += 4 * 997) cores.add(dados[i] + ',' + dados[i + 1] + ',' + dados[i + 2]);
      if (cores.size > 3) coloridos++;
    } catch { /* canvas protegido */ }
  }
  return { total: canvases.length, coloridos };
});
console.log('tiles canvas na tela sem rede:', JSON.stringify(tiles), '· requisições externas tentadas:', externas);
await page.screenshot({ path: 'capturas/celular-mapa-offline-sem-rede-v2.png' });
console.log('capturas/celular-mapa-offline-sem-rede-v2.png');
if (!tiles.coloridos) { console.error('FALHA: nenhum tile desenhado sem rede'); process.exitCode = 1; }
if (externas > 0) { console.error('FALHA: o mapa tentou buscar tiles na rede'); process.exitCode = 1; }

// 4. apaga o pacote pela UI
await ctx.unroute('**/*');
await page.click('#nav [data-secao="mais"]');
await page.waitForTimeout(600);
const cartao2 = page.locator('.dj-mapa-fase', { hasText: 'Patagônia' });
await cartao2.scrollIntoViewIfNeeded();
await cartao2.locator('[data-act="mapa-apagar"]').click();
await page.waitForTimeout(400);
await page.click('[data-act="mapa-apagar-ok"]');
await page.waitForFunction(
  () => [...document.querySelectorAll('.dj-mapa-fase')].some(c => c.textContent.includes('Patagônia') && c.textContent.includes('Baixar')),
  null, { timeout: 30000 });
console.log('pacote apagado pela UI: ok');

await navegador.close();
servidor.close();
if (erros.length) { console.log('\nERROS DE CONSOLE:'); [...new Set(erros)].forEach(e => console.log(' -', e)); process.exitCode = 1; }
else console.log('sem erros de console');
