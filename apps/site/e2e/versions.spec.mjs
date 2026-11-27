// Fase 6 — snapshot v0.4 (versão Atual) × Rascunho, redirects, busca por versão,
// rota de impressão, 404 e observações menores das revisões.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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

async function search(page, q) {
  await page.waitForLoadState('networkidle');
  const input = page.locator('input.navbar__search-input');
  await input.click();
  await expect(input).toBeFocused();
  await page.keyboard.type(q);
  const opts = page.locator('[role=option]');
  await expect(opts.first()).toBeVisible({timeout: 10_000});
  return opts;
}

for (const from of ['/especificacao', '/especificacao/', '/especificacao/latest']) {
  test(`redirect ${from} → versão Atual (/especificacao/v0.4)`, async ({page}) => {
    await page.goto(from);
    await expect(page).toHaveURL(/\/especificacao\/v0\.4$/);
  });
}

test('v0.4 é a Atual: badge, sem banner; Rascunho tem banner com link para a Atual', async ({page}) => {
  const external = await lockNetwork(page);
  await page.goto('/especificacao/v0.4/eixo-1/escopos');
  await expect(page.locator('.theme-doc-version-badge')).toHaveText(/v0\.4 · Atual/);
  await expect(page.locator('.theme-doc-version-banner')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveText('Escopos de autorização');
  await page.goto('/especificacao/rascunho/eixo-1/escopos');
  await expect(page.locator('.theme-doc-version-badge')).toHaveText(/Rascunho \(v0\.5\)/);
  const banner = page.locator('.theme-doc-version-banner');
  await expect(banner).toContainText('Você está lendo o Rascunho (v0.5) da Especificação');
  await banner.locator('a').click();
  await expect(page).toHaveURL(/\/especificacao\/v0\.4\/eixo-1\/escopos$/);
  expect(external).toEqual([]);
});

test('seletor de versão troca entre v0.4 e Rascunho na mesma página (teclado)', async ({page}) => {
  await page.goto('/especificacao/v0.4/eixo-1/escopos');
  const dd = page.locator('a.pabip-version');
  await dd.focus();
  await page.keyboard.press('Enter');
  const item = page.locator('.dropdown--show .dropdown__menu a', {hasText: 'Rascunho'});
  await expect(item).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(item).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/especificacao\/rascunho\/eixo-1\/escopos$/);
});

test('aba Especificação e rodapé apontam para a versão Atual', async ({page}) => {
  await page.goto('/docs/introducao');
  await expect(page.locator('.navbar a', {hasText: 'Especificação'}).first()).toHaveAttribute('href', /\/especificacao\/v0\.4$/);
  await expect(page.locator('footer a', {hasText: 'Especificação'})).toHaveAttribute('href', '/especificacao/v0.4');
});

for (const [v, re] of [['v0.4', /\/especificacao\/v0\.4\/eixo-1\/escopos/], ['rascunho', /\/especificacao\/rascunho\/eixo-1\/escopos/]]) {
  test(`busca por versão: em /especificacao/${v}/ o resultado é da mesma versão`, async ({page}) => {
    await page.goto(`/especificacao/${v}/eixo-2/endpoints`);
    await search(page, 'Escopos');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(re);
  });
}

test('llms.txt tem a seção v0.4 · Atual e os .md da v0.4 existem', async ({request}) => {
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('## Especificação — v0.4 · Atual');
  expect(llms).toContain('## Especificação — Rascunho (v0.5)');
  const md = await request.get('/especificacao/v0.4/eixo-1/escopos.md');
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain('versao: v0.4 · Atual');
});

test('rota de impressão: todas as páginas da spec em uma, sem navegação, 0 rede externa', async ({page}) => {
  const external = await lockNetwork(page);
  const resp = await page.goto('/especificacao/rascunho/imprimir');
  expect(resp.status()).toBe(200);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.pabip-print__page')).toHaveCount(27);
  await expect(page.locator('.navbar')).toBeHidden();
  await expect(page.locator('.theme-doc-sidebar-container')).toHaveCount(0);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  // links entre páginas da spec viram âncoras internas
  expect(await page.locator('.pabip-print a[href^="/especificacao/rascunho/"]').count()).toBe(0);
  expect(await page.locator('.pabip-print a[href^="#sec-"]').count()).toBeGreaterThan(30);
  await page.locator('.pabip-print a[href="#sec-3-4"]').first().click();
  await expect(page.locator('#sec-3-4')).toBeInViewport();
  const axe = await new AxeBuilder({page}).analyze();
  expect(axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([]);
  expect(external).toEqual([]);
});

test('página 404: status 404, título, navegação e axe', async ({page}) => {
  const resp = await page.goto('/esta-pagina-nao-existe');
  expect(resp.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.navbar')).toBeVisible();
  const axe = await new AxeBuilder({page}).analyze();
  expect(axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([]);
});

test('detalhe do evento: sem título duplicado (H1 só para leitores de tela, cabeçalho 6.5 visível)', async ({page}) => {
  await page.goto('/especificacao/rascunho/eixo-4/detalhe-do-evento');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveClass(/pabip-sr-only/);
  await expect(page.locator('h2#sec-6-5')).toHaveText(/6\.5 Endpoint de detalhe de evento/);
  const visibleTitles = await page.locator('article :is(h1,h2,h3):not(.pabip-sr-only)').allInnerTexts();
  expect(visibleTitles.filter((t) => /Endpoint de detalhe de evento/.test(t))).toHaveLength(1);
});

test('rótulos de callout com inicial maiúscula', async ({page}) => {
  await page.goto('/docs/implementar/por-onde-comecar');
  await expect(page.locator('.theme-admonition').first()).toContainText(/^(Dica|Observação|Aviso|Informação|Perigo|Cuidado)/);
});

test('sidebar escura: só o item ativo tem o fundo de destaque, sem aba nem contorno (categoria não)', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark'});
  await page.goto('/docs/implementar/leituras-de-placa/visao-geral', {waitUntil: 'networkidle'});
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // expect.poll: espera a hidratação/transições de cor terminarem
  const styles = () =>
    page.locator('.theme-doc-sidebar-container .menu__link--active').evaluateAll((as) =>
      as.map((a) => ({bg: getComputedStyle(a).backgroundColor, shadow: getComputedStyle(a).boxShadow})),
    );
  await expect.poll(async () => (await styles()).filter((s) => s.bg !== 'rgba(0, 0, 0, 0)').length).toBe(1);
  expect((await styles()).every((s) => s.shadow === 'none')).toBe(true);
});

test('índice de busca sem o glifo dos selos', async ({request}) => {
  const idx = await (await request.get('/search-index.json')).text();
  expect(idx).not.toContain('⌁');
});

test('teclado: passar pela busca com Tab não devolve o foco a ela quando o índice carrega', async ({page}) => {
  await page.goto('/especificacao/rascunho/eixo-4/detalhe-do-evento');
  await page.waitForLoadState('networkidle');
  const input = page.locator('input.navbar__search-input');
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    if (await input.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(input).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(2500); // tempo para o índice da busca carregar
  await expect(input).not.toBeFocused();
  // o atalho continua focando a busca (o perfil "Desktop Chrome" do Playwright usa UA de Windows: Ctrl+K)
  await page.keyboard.press('Control+k');
  await expect(input).toBeFocused();
});
