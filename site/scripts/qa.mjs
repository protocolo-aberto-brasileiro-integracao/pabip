// QA da Fase 6 (doc 03 §5.1, §5.3 e §6). Uso: npm run build && npm run qa
// Serve o build em localhost (scripts/lib/static-server.mjs: estático com gzip, como um
// host de produção; o `docusaurus serve` não comprime) e grava em docs-plano/impl/qa-6/:
//   relatorio-qa.md / relatorio-qa.json  (resumo e veredito)
//   lighthouse/<página>.html             (relatório completo do Lighthouse, mobile)
// Itens:
//  1. Lighthouse mobile nas 6 páginas fixas: Performance ≥ 90, A11y ≥ 95, BP ≥ 95, SEO ≥ 95
//     (Chrome do Playwright; 3 execuções por página, vale a mediana de Performance).
//  2. axe: 0 violações serious/critical nas 6 páginas (claro/escuro, 390/1280 px).
//  3. 404 e redirects (/, /especificacao, /especificacao/latest, /comunidade).
//  4. Teclado: skip link, Tab percorre a página inteira sem armadilha, foco visível em
//     todo elemento focado, menu móvel abre/fecha por teclado, ⌘K/Ctrl+K abre a busca.
//  5. 0 rede externa no site inteiro: todas as rotas do sitemap + rotas de impressão
//     + 404 (HTML, com requisições externas bloqueadas e contadas) e todos os .md do llms.txt.
// Sai com código ≠ 0 se algum item falhar.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import {SITE_DIR} from './lib/page-map.mjs';
import {startStaticServer} from './lib/static-server.mjs';

const PORT = Number(process.env.PABIP_QA_PORT ?? 3232);
const BASE = `http://localhost:${PORT}`;
const OUT = join(SITE_DIR, '..', 'docs-plano', 'impl', 'qa-6');
const RUNS = Number(process.env.PABIP_QA_LH_RUNS ?? 3);
const PAGES = [
  '/docs/introducao',
  '/docs/implementar/por-onde-comecar',
  '/especificacao/rascunho/',
  '/especificacao/rascunho/eixo-4/detalhe-do-evento',
  '/especificacao/rascunho/base/glossario',
  '/especificacao/rascunho/referencia/erros',
];
const GOALS = {performance: 90, accessibility: 95, 'best-practices': 95, seo: 95};
const REDIRECTS = [
  ['/', '/docs/introducao'],
  ['/especificacao', '/especificacao/v0.4/'],
  ['/especificacao/latest', '/especificacao/v0.4/'],
  ['/comunidade', '/comunidade/contribuir'],
];

if (!existsSync(join(SITE_DIR, 'build', 'sitemap.xml'))) {
  console.error('[qa] build ausente — rode `npm run build` antes.');
  process.exit(1);
}
mkdirSync(join(OUT, 'lighthouse'), {recursive: true});

const server = await startStaticServer(join(SITE_DIR, 'build'), PORT);
const stopServer = () => server.close();

const report = {data: new Date().toISOString().slice(0, 10), lighthouse: [], axe: [], redirects: [], notFound: null, keyboard: [], crawl: null, falhas: []};
const fail = (m) => { report.falhas.push(m); console.error(`[qa] ✗ ${m}`); };
const slug = (p) => p.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'raiz';
const isLocal = (u) => ['localhost', '127.0.0.1'].includes(u.hostname) || ['data:', 'blob:'].includes(u.protocol);

async function lockNetwork(page) {
  const external = [];
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (isLocal(u)) return route.continue();
    external.push(u.href);
    return route.abort();
  });
  return external;
}

// ---- 1. Lighthouse (mobile; padrão do Lighthouse: Moto G Power emulado, 4G lento) ----
const chrome = await chromeLauncher.launch({chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox']});
try {
  for (const path of PAGES) {
    const runs = [];
    let html = null;
    for (let i = 0; i < RUNS; i++) {
      const res = await lighthouse(`${BASE}${path}`, {port: chrome.port, output: 'html', logLevel: 'error', onlyCategories: Object.keys(GOALS)});
      const s = Object.fromEntries(Object.keys(GOALS).map((k) => [k, Math.round(res.lhr.categories[k].score * 100)]));
      const ext = res.lhr.audits['network-requests']?.details?.items?.filter((it) => !isLocal(new URL(it.url))).length ?? 0;
      runs.push({...s, external: ext});
      html ??= res.report;
      if (s.performance >= GOALS.performance && i === 0) html = res.report;
    }
    const median = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[Math.floor(runs.length / 2)];
    const scores = Object.fromEntries(Object.keys(GOALS).map((k) => [k, median(k)]));
    writeFileSync(join(OUT, 'lighthouse', `${slug(path)}.html`), html);
    const ext = Math.max(...runs.map((r) => r.external));
    report.lighthouse.push({path, scores, runs, external: ext});
    console.log(`[qa] lighthouse ${path}: ${JSON.stringify(scores)}`);
    for (const [k, goal] of Object.entries(GOALS)) if (scores[k] < goal) fail(`Lighthouse ${k} ${scores[k]} < ${goal} em ${path}`);
    if (ext) fail(`Lighthouse viu ${ext} requisição(ões) externa(s) em ${path}`);
  }
} finally {
  await chrome.kill();
}

const browser = await chromium.launch();

// ---- 2. axe ----
for (const path of PAGES) for (const width of [390, 1280]) for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({viewport: {width, height: 900}, colorScheme: theme, reducedMotion: 'reduce'});
  const page = await ctx.newPage();
  await lockNetwork(page);
  await page.goto(`${BASE}${path}`, {waitUntil: 'networkidle'});
  const res = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  const bad = res.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  const other = res.violations.filter((v) => !['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} (${v.impact})`);
  report.axe.push({path, width, theme, seriousCritical: bad.map((v) => v.id), outras: other});
  if (bad.length) fail(`axe ${path} @${width} ${theme}: ${bad.map((v) => `${v.id}: ${v.nodes.length}`).join(', ')}`);
  await ctx.close();
}
console.log(`[qa] axe: ${report.axe.length} combinações`);

// ---- 3. 404 e redirects ----
{
  const ctx404 = await browser.newContext();
  const page = await ctx404.newPage();
  const ext = await lockNetwork(page);
  const resp = await page.goto(`${BASE}/nao-existe-${Date.now()}`, {waitUntil: 'networkidle'});
  const h1 = (await page.locator('h1').first().textContent().catch(() => '')) ?? '';
  const nav = await page.locator('nav[aria-label="Principal"], .navbar').count();
  const axe = await new AxeBuilder({page}).analyze();
  const bad = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id);
  report.notFound = {status: resp.status(), h1: h1.trim(), navegacao: nav > 0, axeSeriousCritical: bad, external: ext.length};
  if (resp.status() !== 404) fail(`404: status ${resp.status()}`);
  if (!h1.trim() || !nav) fail('404 sem título ou sem navegação para voltar');
  if (bad.length || ext.length) fail(`404: axe ${bad.join(',')} / rede externa ${ext.length}`);
  for (const [from, to] of REDIRECTS) {
    await page.goto(`${BASE}${from}`, {waitUntil: 'networkidle'});
    const got = new URL(page.url()).pathname;
    report.redirects.push({from, to, got, ok: got === to});
    if (got !== to) fail(`redirect ${from} → ${got} (esperado ${to})`);
  }
  await ctx404.close();
}

// ---- 4. Teclado ----
async function tabWalk(path, width) {
  const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion: 'reduce'});
  await lockNetwork(page);
  await page.goto(`${BASE}${path}`, {waitUntil: 'networkidle'});
  const r = {path, width, passos: 0, semFocoVisivel: [], chegouAoRodape: false, skipLink: false, voltouAoInicio: false};
  // 1º Tab: link "Pular para o conteúdo"; Enter move o foco para o conteúdo.
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => ({text: document.activeElement?.textContent?.trim(), href: document.activeElement?.getAttribute('href')}));
  r.skipLink = /pular/i.test(first.text ?? '');
  const seen = new Set();
  for (let i = 0; i < 600; i++) {
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return {body: true};
      const s = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const visible = rect.width > 0 && rect.height > 0 && s.visibility !== 'hidden';
      const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
      // identidade estável do elemento (a posição muda com a rolagem suave)
      const seenBefore = el.dataset.pabipQaSeen === '1';
      el.dataset.pabipQaSeen = '1';
      const key = seenBefore ? 'REVISITA' : `${Math.random()}`;
      return {key, visible, ring, inFooter: !!el.closest('footer'), label: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)}"`};
    });
    if (info.body || info.key === 'REVISITA') { r.voltouAoInicio = true; break; }
    seen.add(info.key);
    r.passos++;
    if (info.inFooter) r.chegouAoRodape = true;
    if (info.visible && !info.ring) r.semFocoVisivel.push(info.label);
    await page.keyboard.press('Tab');
  }
  await page.close();
  return r;
}
for (const path of PAGES.slice(0, 4)) for (const width of [390, 1280]) {
  const r = await tabWalk(path, width);
  report.keyboard.push(r);
  if (!r.skipLink) fail(`teclado ${path} @${width}: 1º Tab não é "Pular para o conteúdo"`);
  if (!r.chegouAoRodape) fail(`teclado ${path} @${width}: Tab não chega ao rodapé (armadilha?)`);
  if (!r.voltouAoInicio) fail(`teclado ${path} @${width}: Tab não sai da página (armadilha?)`);
  if (r.semFocoVisivel.length) fail(`teclado ${path} @${width}: sem foco visível em ${r.semFocoVisivel.slice(0, 5).join('; ')}`);
}
{
  // Menu móvel e busca por teclado.
  const page = await browser.newPage({viewport: {width: 390, height: 900}});
  await lockNetwork(page);
  await page.goto(`${BASE}/especificacao/rascunho/eixo-1/escopos`, {waitUntil: 'networkidle'});
  const toggle = page.locator('button.navbar__toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const opened = (await toggle.getAttribute('aria-expanded')) === 'true' && (await page.locator('.navbar-sidebar').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const closed = !(await page.locator('.navbar-sidebar').isVisible());
  const focusBack = await page.evaluate(() => document.activeElement?.classList.contains('navbar__toggle'));
  await page.setViewportSize({width: 1280, height: 900});
  await page.keyboard.press('ControlOrMeta+k');
  await page.waitForTimeout(300);
  const searchFocused = await page.evaluate(() => document.activeElement?.getAttribute('role') === 'combobox' || document.activeElement?.type === 'search');
  report.keyboard.push({menuMovel: {abre: opened, fechaComEsc: closed, focoVoltaAoBotao: focusBack}, busca: {atalhoAbre: searchFocused}});
  if (!opened || !closed || !focusBack) fail(`menu móvel por teclado: abre ${opened}, Esc fecha ${closed}, foco volta ${focusBack}`);
  if (!searchFocused) fail('atalho da busca não focou o campo');
  // Seletor de versão por teclado (aba Especificação).
  const dd = page.locator('a.pabip-version');
  await dd.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const items = await page.locator('.dropdown__menu .dropdown__link:visible').allTextContents();
  report.keyboard.push({seletorVersao: items});
  if (!items.some((t) => /Rascunho/.test(t)) || !items.some((t) => /v0\.4/.test(t))) fail(`seletor de versão por teclado: itens ${JSON.stringify(items)}`);
  await page.close();
}
console.log('[qa] teclado ok');

// ---- 5. 0 rede externa no site inteiro ----
{
  const sitemap = readFileSync(join(SITE_DIR, 'build', 'sitemap.xml'), 'utf8');
  const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  routes.push('/especificacao/rascunho/imprimir', '/nao-existe-crawl');
  const llms = readFileSync(join(SITE_DIR, 'build', 'llms.txt'), 'utf8');
  const mds = [...new Set([...llms.matchAll(/\]\((\/[^)\s]+\.md)\)/g)].map((m) => m[1]))];
  const crawl = {rotasHtml: routes.length, md: mds.length, externas: [], status: []};
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const ext = await lockNetwork(page);
  for (const r of routes) {
    const before = ext.length;
    const resp = await page.goto(`${BASE}${r}`, {waitUntil: 'networkidle'});
    const want = r.startsWith('/nao-existe') ? 404 : 200;
    if (resp.status() !== want) crawl.status.push(`${r} → ${resp.status()}`);
    for (const u of ext.slice(before)) crawl.externas.push(`${r}: ${u}`);
  }
  for (const md of mds) {
    const res = await fetch(`${BASE}${md}`);
    if (res.status !== 200) crawl.status.push(`${md} → ${res.status}`);
  }
  report.crawl = crawl;
  if (crawl.externas.length) fail(`rede externa: ${crawl.externas.slice(0, 5).join('; ')}`);
  if (crawl.status.length) fail(`status inesperado: ${crawl.status.slice(0, 5).join('; ')}`);
  console.log(`[qa] crawler: ${routes.length} rotas HTML + ${mds.length} .md, ${crawl.externas.length} requisição(ões) externa(s)`);
  await ctx.close();
}
await browser.close();
stopServer();

// ---- relatório ----
writeFileSync(join(OUT, 'relatorio-qa.json'), `${JSON.stringify(report, null, 2)}\n`);
const L = [
  '# QA da Fase 6 — relatório gerado por `npm run qa`',
  '',
  `Data: ${report.data}. Build de rascunho (\`npm run build\`), servido em localhost por um servidor estático com gzip (\`scripts/lib/static-server.mjs\`, como um host de produção). Gerado por \`site/scripts/qa.mjs\`; não editar à mão.`,
  '',
  `**Veredito: ${report.falhas.length ? `FALHOU (${report.falhas.length})` : 'OK'}**`,
  '',
  `## 1. Lighthouse (mobile, mediana de ${RUNS} execuções)`,
  '',
  '| Página | Performance (≥ 90) | Acessibilidade (≥ 95) | Boas práticas (≥ 95) | SEO (≥ 95) | Rede externa | Execuções (Perf.) |',
  '|---|---|---|---|---|---|---|',
  ...report.lighthouse.map((l) => `| \`${l.path}\` | ${l.scores.performance} | ${l.scores.accessibility} | ${l.scores['best-practices']} | ${l.scores.seo} | ${l.external} | ${l.runs.map((r) => r.performance).join(', ')} |`),
  '',
  'Relatórios completos em `lighthouse/*.html`.',
  '',
  '## 2. axe (serious/critical)',
  '',
  '| Página | 390 claro | 390 escuro | 1280 claro | 1280 escuro |',
  '|---|---|---|---|---|',
  ...PAGES.map((p) => `| \`${p}\` | ${[390, 1280].flatMap((w) => ['light', 'dark'].map((t) => report.axe.find((a) => a.path === p && a.width === w && a.theme === t))).map((a) => (a.seriousCritical.length ? `✗ ${a.seriousCritical.join(', ')}` : '0')).join(' | ')} |`),
  '',
  `Violações menores (moderate/minor), só informativas: ${[...new Set(report.axe.flatMap((a) => a.outras))].join(', ') || 'nenhuma'}.`,
  '',
  '## 3. Página 404 e redirects',
  '',
  `- 404: status ${report.notFound.status}, título "${report.notFound.h1}", navegação ${report.notFound.navegacao ? 'presente' : 'ausente'}, axe serious/critical ${report.notFound.axeSeriousCritical.length}, rede externa ${report.notFound.external}.`,
  ...report.redirects.map((r) => `- \`${r.from}\` → \`${r.got}\` ${r.ok ? '(ok)' : `(esperado \`${r.to}\`)`}`),
  '',
  '## 4. Teclado',
  '',
  '| Página | Largura | 1º Tab = "Pular para o conteúdo" | Paradas de Tab | Chega ao rodapé | Sai da página (sem armadilha) | Sem foco visível |',
  '|---|---|---|---|---|---|---|',
  ...report.keyboard.filter((k) => k.path).map((k) => `| \`${k.path}\` | ${k.width} | ${k.skipLink ? 'sim' : 'não'} | ${k.passos} | ${k.chegouAoRodape ? 'sim' : 'não'} | ${k.voltouAoInicio ? 'sim' : 'não'} | ${k.semFocoVisivel.length} |`),
  '',
  ...report.keyboard.filter((k) => !k.path).map((k) => `- ${JSON.stringify(k)}`),
  '',
  '## 5. Rede externa (site inteiro)',
  '',
  `- ${report.crawl.rotasHtml} rotas HTML (sitemap + impressão + 404) abertas no Chromium com a rede externa bloqueada e contada: **${report.crawl.externas.length}** requisição(ões) externa(s).`,
  `- ${report.crawl.md} arquivos \`.md\` do \`llms.txt\`: ${report.crawl.status.length ? report.crawl.status.join('; ') : 'todos 200'}.`,
  '',
  '## Falhas',
  '',
  ...(report.falhas.length ? report.falhas.map((f) => `- ${f}`) : ['Nenhuma.']),
  '',
];
writeFileSync(join(OUT, 'relatorio-qa.md'), L.join('\n'));
console.log(`[qa] ${report.falhas.length ? `FALHOU (${report.falhas.length})` : 'ok'} — relatório em docs-plano/impl/qa-6/relatorio-qa.md`);
process.exit(report.falhas.length ? 1 : 0);
