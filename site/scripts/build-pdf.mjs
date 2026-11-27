// build-pdf (Fase 6; doc 03 §7): gera, localmente, o PDF da Especificação a partir da
// rota de impressão /especificacao/rascunho/imprimir, com o Chromium do Playwright.
// Uso: npm run build && npm run pdf   (saída: build/pdf/pabip-especificacao-rascunho.pdf)
// Nada é publicado nem enviado: serve o build em localhost e bloqueia rede externa.
// DOCX não é gerado (D-17: recomendação do plano = aposentar o DOCX).
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {SITE_DIR} from './lib/page-map.mjs';

const PORT = Number(process.env.PABIP_PDF_PORT ?? 3231);
const ROUTE = '/especificacao/rascunho/imprimir';
const OUT_DIR = join(SITE_DIR, 'build', 'pdf');
const OUT = join(OUT_DIR, 'pabip-especificacao-rascunho.pdf');

if (!existsSync(join(SITE_DIR, 'build', 'especificacao', 'rascunho', 'imprimir', 'index.html')) && !existsSync(join(SITE_DIR, 'build', 'especificacao', 'rascunho', 'imprimir.html'))) {
  console.error('[pdf] rota de impressão ausente no build — rode `npm run build` antes.');
  process.exit(1);
}

const server = spawn('npx', ['docusaurus', 'serve', '--port', String(PORT), '--host', 'localhost', '--no-open'], {cwd: SITE_DIR, stdio: 'ignore', detached: true});
const stop = () => { try { process.kill(-server.pid); } catch { /* já encerrado */ } };
process.on('exit', stop);

async function waitServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://localhost:${PORT}${ROUTE}`);
      if (res.ok) return;
    } catch { /* ainda subindo */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('servidor local não respondeu');
}

try {
  await waitServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({colorScheme: 'light'});
  const external = [];
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'localhost') { external.push(u.href); return route.abort(); }
    return route.continue();
  });
  await page.goto(`http://localhost:${PORT}${ROUTE}`, {waitUntil: 'networkidle'});
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({media: 'print', colorScheme: 'light'});
  mkdirSync(OUT_DIR, {recursive: true});
  await page.pdf({
    path: OUT,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:8px;width:100%;padding:0 16mm;font-family:sans-serif">PABIP · Especificação · Rascunho (v0.5)</div>',
    footerTemplate: '<div style="font-size:8px;width:100%;padding:0 16mm;text-align:right;font-family:sans-serif"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
  await browser.close();
  if (external.length) {
    console.error(`[pdf] ✗ requisições externas bloqueadas: ${external.join(', ')}`);
    process.exitCode = 1;
  }
  console.log(`[pdf] ok — ${OUT.replace(`${SITE_DIR}/`, 'site/')} (${Math.round(statSync(OUT).size / 1024)} KB), 0 rede externa`);
} catch (e) {
  console.error(`[pdf] ✗ ${e.message}`);
  process.exitCode = 1;
} finally {
  stop();
}
