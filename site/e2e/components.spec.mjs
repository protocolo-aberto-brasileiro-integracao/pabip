// Componentes de conteúdo (subetapa 2.3): screenshots, axe, teclado e persistência.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const SHOTS = fileURLToPath(new URL('../../docs-plano/impl/screens-2.3/', import.meta.url));
mkdirSync(SHOTS, {recursive: true});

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

async function axe(page) {
  const res = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return res.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
}

for (const width of [390, 1280]) {
  for (const theme of ['light', 'dark']) {
    for (const [name, path] of [['qa-componentes', '/qa/componentes'], ['introducao', '/docs/introducao']]) {
      test(`${name} @${width}px ${theme}`, async ({page}) => {
        await page.setViewportSize({width, height: 900});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        const external = await lockNetwork(page);
        await page.goto(path, {waitUntil: 'networkidle'});
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        if (name === 'qa-componentes') {
          await page.locator('.pabip-accordion').first().evaluate((d) => (d.open = true));
          await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
        }
        await page.screenshot({path: join(SHOTS, `${name}-${width}-${theme}.png`), fullPage: true});
        expect(await axe(page)).toEqual([]);
        expect(external).toEqual([]);
      });
    }
  }
}

test('P-6: botão primário nunca verde-ativo no claro', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await page.goto('/qa/componentes', {waitUntil: 'networkidle'});
  const bg = await page.locator('.pabip-button--primary').evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(bg).not.toBe('rgb(199, 240, 75)');
});

test('cards: o card inteiro é um link alcançável por teclado', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/docs/introducao', {waitUntil: 'networkidle'});
  const cards = page.locator('a.pabip-card');
  expect(await cards.count()).toBe(6); // 3.1: 6 cards em 3 grupos (doc 02 §4.1)
  // Cada card é um único alvo de Tab (nenhum link aninhado).
  expect(await page.locator('a.pabip-card a').count()).toBe(0);
  await cards.first().focus();
  for (let i = 0; i < 20 && !(await cards.first().evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(cards.first()).toBeFocused();
  expect(await cards.first().evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('solid');
  await page.keyboard.press('Tab');
  await expect(cards.nth(1)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/docs\/implementar\/por-onde-comecar\/?$/);
  await expect(page.locator('.pabip-badge')).toHaveText('Informativo');
});

test('cards: navegação real por Tab a partir do conteúdo', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/docs/introducao', {waitUntil: 'networkidle'});
  await page.locator('article h2').first().click();
  const seen = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const cls = await page.evaluate(() => document.activeElement.className);
    if (String(cls).includes('pabip-card')) seen.push(await page.evaluate(() => document.activeElement.getAttribute('href')));
  }
  expect(seen.length).toBeGreaterThanOrEqual(4);
});

test('code group: Tabs persistem groupId="lang" (sincronia e recarga)', async ({page}) => {
  await page.goto('/qa/componentes', {waitUntil: 'networkidle'});
  const groups = page.locator('.pabip-code-group');
  await expect(groups).toHaveCount(2);
  await groups.nth(0).getByRole('tab', {name: 'cURL'}).click();
  await expect(groups.nth(0).getByRole('tab', {name: 'cURL'})).toHaveAttribute('aria-selected', 'true');
  await expect(groups.nth(1).getByRole('tab', {name: 'cURL'})).toHaveAttribute('aria-selected', 'true');
  await page.reload({waitUntil: 'networkidle'});
  await expect(page.locator('.pabip-code-group').nth(1).getByRole('tab', {name: 'cURL'})).toHaveAttribute('aria-selected', 'true');
  // Teclado: setas trocam de aba.
  const curl = page.locator('.pabip-code-group').first().getByRole('tab', {name: 'cURL'});
  await curl.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.pabip-code-group').first().getByRole('tab', {name: 'JSON'})).toBeFocused();
  // Título de arquivo e botão copiar nativos.
  await page.locator('.pabip-code-group').first().getByRole('tab', {name: 'HTTP'}).click();
  await expect(page.locator('.pabip-code-group').first().getByText('requisicao.http')).toBeVisible();
  await expect(page.locator('.pabip-code-group').first().locator('button[aria-label*="opiar"], button[title*="opiar"]').first()).toHaveCount(1);
});

test('accordion abre e fecha com teclado', async ({page}) => {
  await page.goto('/qa/componentes', {waitUntil: 'networkidle'});
  const acc = page.locator('.pabip-accordion').first();
  const summary = acc.locator('summary');
  await expect(acc).not.toHaveAttribute('open', '');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(acc).toHaveAttribute('open', '');
  await expect(acc.locator('.pabip-accordion__body')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(acc).not.toHaveAttribute('open', '');
});

test('/qa/componentes fora do sitemap', async ({request}) => {
  const res = await request.get('/sitemap.xml');
  expect(await res.text()).not.toContain('/qa/componentes');
});
