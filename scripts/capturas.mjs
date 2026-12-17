// Capturas desktop + celular das telas Rota/Hoje/Diário/Gastos.
// O padrão do app é o Preto AMOLED; o bloco celular-*-amoled fixa o tema
// escuro explicitamente (tema-v1=escuro) para a captura não depender do padrão.
// Uso: npm run build && node scripts/capturas.mjs
// Serve o dist/ localmente, semeia paradas visitadas, usa o GPS simulado
// perto de Salvador e os dados de exemplo do diário. Mapa em modo offline
// (vetorial), que é como o app abre sem internet.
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

const navegador = await chromium.launch();
const erros = [];

async function novaPagina(viewport, tema) {
  const ctx = await navegador.newContext({
    viewport,
    geolocation: { latitude: -12.9777, longitude: -38.5016, accuracy: 12 }, // Salvador
    permissions: ['geolocation'],
    locale: 'pt-BR',
  });
  await ctx.addInitScript(tema => {
    if (tema) localStorage.setItem('tema-v1', tema);
    localStorage.setItem('mapa-base-v2', 'off');
    localStorage.setItem('visitados-ba', JSON.stringify(
      ['tanque-novo', 'paramirim', 'livramento', 'brumado', 'tanhacu', 'contendas', 'maracas', 'nova-itarana', 'amargosa', 'santo-antonio-de-jesus', 'cachoeira', 'santo-amaro', 'simoes-filho', 'salvador']));
  }, tema);
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  page.on('pageerror', e => erros.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const foto = async (page, nome) => { await page.screenshot({ path: `capturas/${nome}.png` }); console.log('capturas/' + nome + '.png'); };
const ir = async (page, secao) => { await page.click(`#nav [data-secao="${secao}"]`); await page.waitForTimeout(650); };

// ---------- desktop ----------
{
  const { ctx, page } = await novaPagina({ width: 1440, height: 900 });
  await foto(page, 'desktop-rota');
  await ir(page, 'diario');
  await page.click('[data-act="exemplo"]'); // dados de exemplo do diário
  await page.waitForTimeout(700);
  await foto(page, 'desktop-diario');
  await ir(page, 'gastos');
  await foto(page, 'desktop-gastos');
  await ir(page, 'hoje');
  await page.click('[data-act="gps"]');
  await page.waitForTimeout(1200);
  await foto(page, 'desktop-hoje');
  await ir(page, 'mais');
  await foto(page, 'desktop-mais');
  for (let i = 0; i < 3; i++) { // Preto AMOLED -> claro -> automático -> Preto AMOLED
    await page.evaluate(() => document.querySelector('[data-act="tema"]')?.click());
    await page.waitForTimeout(250);
  }
  await ir(page, 'rota');
  await foto(page, 'desktop-escuro');
  await ctx.close();
}
// ---------- celular ----------
{
  const { ctx, page } = await novaPagina({ width: 390, height: 844 });
  await foto(page, 'celular-rota');
  // abre uma parada da lista (bottom sheet + cartão)
  await page.evaluate(() => document.querySelector('[data-id="salvador"].row')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.click('[data-id="salvador"].row');
  await page.waitForTimeout(800);
  await foto(page, 'celular-parada');
  await ir(page, 'diario');
  await page.click('[data-act="exemplo"]');
  await page.waitForTimeout(700);
  await foto(page, 'celular-diario');
  await ir(page, 'gastos');
  await foto(page, 'celular-gastos');
  await ir(page, 'hoje');
  await page.click('[data-act="gps"]');
  await page.waitForTimeout(1200);
  await foto(page, 'celular-hoje');
  await ctx.close();
}

// ---------- celular Preto AMOLED (tema fixado) ----------
{
  const { ctx, page } = await novaPagina({ width: 390, height: 844 }, 'escuro');
  await foto(page, 'celular-rota-amoled');
  await ir(page, 'diario');
  await page.click('[data-act="exemplo"]');
  await page.waitForTimeout(700);
  await foto(page, 'celular-diario-amoled');
  await ir(page, 'gastos');
  await foto(page, 'celular-gastos-amoled');
  await ir(page, 'hoje');
  await page.click('[data-act="gps"]');
  await page.waitForTimeout(1200);
  await foto(page, 'celular-hoje-amoled');
  await ctx.close();
}

await navegador.close();
servidor.close();
if (erros.length) { console.log('\nERROS DE CONSOLE:'); [...new Set(erros)].forEach(e => console.log(' -', e)); process.exitCode = 1; }
else console.log('\nsem erros de console');
