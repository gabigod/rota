// Captura celular da seção "Dias por estado e país" (aba Cronograma).
// Uso: npm run build && node scripts/capturas-v3.mjs
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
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

const navegador = await chromium.launch();
const erros = [];
const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
await ctx.addInitScript(() => {
  localStorage.setItem('tema-v1', 'escuro');
  localStorage.setItem('mapa-base-v2', 'off');
});
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
page.on('pageerror', e => erros.push(String(e)));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.click('#tab-crono');
await page.waitForTimeout(400);
const texto = await page.evaluate(() => {
  const els = [...document.querySelectorAll('#crono-body .h3')];
  const alvo = els.find(e => e.textContent.includes('Dias por estado e país'));
  alvo?.scrollIntoView({ block: 'start' });
  return document.getElementById('crono-body').innerText;
});
await page.waitForTimeout(300);
await page.screenshot({ path: 'capturas/celular-dias-estado-pais-v3.png' });
console.log(texto.split('\n').slice(0, 60).join('\n'));
console.log('ERROS:', erros.length ? erros : 'nenhum');
await navegador.close();
servidor.close();
