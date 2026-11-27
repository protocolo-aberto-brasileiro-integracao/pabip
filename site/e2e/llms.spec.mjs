// Fase 4 — camada "agentes e máquinas": .md gêmeos, /llms.txt, /llms-full.txt,
// sitemap, bloco sr-only "Índice da documentação" e "Copiar página" (PageActions).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SAMPLES = [
  {path: '/docs/implementar/leituras-de-placa/passo-1-autenticacao', md: '/docs/implementar/leituras-de-placa/passo-1-autenticacao.md', h1: 'Passo 1 — Autenticação (você emite e valida a key)'},
  {path: '/especificacao/rascunho/eixo-1/escopos', md: '/especificacao/rascunho/eixo-1/escopos.md', h1: 'Escopos de autorização'},
  {path: '/especificacao/rascunho/', md: '/especificacao/rascunho.md', h1: 'Especificação do PABIP'},
  {path: '/adotantes/', md: '/adotantes.md', h1: 'Quem adota o PABIP'},
];

async function lockNetwork(page) {
  const external = [];
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (['localhost', '127.0.0.1'].includes(u.hostname) || u.protocol === 'data:' || u.protocol === 'blob:') return route.continue();
    external.push(u.href);
    return route.abort();
  });
  return external;
}

test('llms.txt, llms-full.txt e todos os .md listados respondem 200', async ({request}) => {
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const text = await llms.text();
  expect(text.startsWith('# PABIP')).toBe(true);
  const links = [...text.matchAll(/\]\((\/[^)\s]+\.md)\)/g)].map((m) => m[1]);
  expect(links.length).toBeGreaterThanOrEqual(45);
  for (const l of links) {
    const r = await request.get(l);
    expect(r.status(), l).toBe(200);
    const body = await r.text();
    expect(body.startsWith('---\n'), l).toBe(true);
    expect(body, l).toContain('/llms.txt');
    expect(body, l).not.toMatch(/<Card|<Steps|<Accordion|<CodeGroup|^import /m);
  }
  const full = await request.get('/llms-full.txt');
  expect(full.status()).toBe(200);
  expect(await full.text()).toContain('## 3.4 Escopos');
});

test('sitemap nativo sem /qa nem a raiz de redirect', async ({request}) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('/especificacao/rascunho/eixo-1/escopos');
  expect(xml).not.toContain('/qa/');
  expect(xml).not.toMatch(/<loc>http:\/\/localhost\/<\/loc>/);
});

for (const s of SAMPLES) {
  test(`bloco sr-only e PageActions em ${s.path}`, async ({page}) => {
    const external = await lockNetwork(page);
    await page.goto(s.path);
    await expect(page.locator('h1')).toHaveText(s.h1);
    const idx = page.locator('[data-agent-docs-index]');
    await expect(idx).toHaveCount(1);
    await expect(idx.locator('a[href="/llms.txt"]')).toHaveCount(1);
    await expect(page.getByRole('button', {name: 'Copiar página'})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Mais opções da página'})).toHaveAttribute('aria-expanded', 'false');
    expect(external).toEqual([]);
  });
}

test('Copiar página copia o .md (clipboard) e anuncia "Copiado"', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const external = await lockNetwork(page);
  const s = SAMPLES[0];
  await page.goto(s.path);
  await page.getByRole('button', {name: 'Copiar página'}).click();
  await expect(page.locator('#pabip-page-actions-status')).toHaveText('Copiado');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const expected = await (await page.request.get(s.md)).text();
  expect(copied).toBe(expected);
  expect(copied).toContain(`# ${s.h1}`);
  expect(external).toEqual([]);
});

test('menu por teclado: abre, navega com setas, Esc fecha e devolve o foco', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(SAMPLES[1].path);
  const toggle = page.getByRole('button', {name: 'Mais opções da página'});
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const items = page.getByRole('menuitem');
  await expect(items).toHaveCount(3);
  await expect(items.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(1)).toBeFocused();
  await expect(items.nth(1)).toContainText('Ver como Markdown');
  await page.keyboard.press('End');
  await expect(items.nth(2)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(items.nth(0)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await expect(page.getByRole('menu')).toBeHidden();
  // "Copiar página" pelo menu (Enter) também copia
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.locator('#pabip-page-actions-status')).toHaveText('Copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('# Escopos de autorização');
});

test('Ver como Markdown abre o .md e Baixar .md baixa o arquivo', async ({page, context}) => {
  const s = SAMPLES[1];
  await page.goto(s.path);
  await page.getByRole('button', {name: 'Mais opções da página'}).click();
  const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('menuitem', {name: /Ver como Markdown/}).click()]);
  await popup.waitForLoadState();
  expect(new URL(popup.url()).pathname).toBe(s.md);
  expect(await popup.locator('body').innerText()).toContain('# Escopos de autorização');
  await page.getByRole('button', {name: 'Mais opções da página'}).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', {name: /Baixar \.md/}).click()]);
  expect(download.suggestedFilename()).toBe('escopos.md');
});

for (const scheme of ['light', 'dark']) {
  for (const width of [390, 1280]) {
    test(`axe com o menu aberto (${scheme}, ${width}px)`, async ({page}) => {
      const external = await lockNetwork(page);
      await page.emulateMedia({colorScheme: scheme});
      await page.setViewportSize({width, height: 900});
      await page.goto(SAMPLES[0].path);
      await page.getByRole('button', {name: 'Mais opções da página'}).click();
      await expect(page.getByRole('menu')).toBeVisible();
      const res = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const bad = res.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
      expect(bad).toEqual([]);
      expect(external).toEqual([]);
    });
  }
}
