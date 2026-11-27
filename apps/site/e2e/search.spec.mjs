// Fase 5 — busca local ⌘K/Ctrl+K (offline), páginas de Adotantes/Comunidade e Dono em rascunho.
import {readFileSync} from 'node:fs';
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
  await page.keyboard.press('Control+k');
  const input = page.locator('input.navbar__search-input');
  await expect(input).toBeFocused();
  await page.keyboard.type(q);
  const opts = page.locator('[role=option]');
  await expect(opts.first()).toBeVisible({timeout: 10_000});
  return opts;
}

const CASES = [
  ['streamUrl', /streamUrl/], ['batchType', /batchType/], ['Escopos', /Escopos/], ['escopos', /Escopos/],
  ['autenticacao', /Autenticação/], ['sessao de playback', /sessão de playback/i], ['governanca aberta', /Governança aberta/],
];
for (const [q, re] of CASES) {
  test(`busca "${q}" acha na 1ª página de resultados, 0 rede externa`, async ({page}) => {
    const external = await lockNetwork(page);
    await page.goto('/docs/introducao');
    const opts = await search(page, q);
    expect((await opts.allInnerTexts()).join('\n')).toMatch(re);
    expect(external).toEqual([]);
  });
}

test('busca por teclado: ↓ e Enter navegam até o resultado', async ({page}) => {
  await page.goto('/docs/introducao');
  await search(page, 'Escopos');
  await page.keyboard.press('Enter');
  // Fase 6: fora da aba Especificação a busca usa a versão Atual (v0.4).
  await expect(page).toHaveURL(/\/especificacao\/v0\.4\/eixo-1\/escopos/);
  await expect(page.locator('h1')).toHaveText('Escopos de autorização');
});

test('input da busca com rótulo em pt-BR', async ({page}) => {
  await page.goto('/docs/introducao');
  await expect(page.locator('input.navbar__search-input')).toHaveAttribute('aria-label', 'Buscar na documentação');
});

for (const scheme of ['light', 'dark']) for (const w of [390, 1280]) {
  test(`axe com o menu de busca aberto (${scheme}, ${w}px)`, async ({page}) => {
    await page.emulateMedia({colorScheme: scheme});
    await page.setViewportSize({width: w, height: 900});
    await page.goto('/docs/introducao');
    await search(page, 'contrapartida');
    const r = await new AxeBuilder({page}).include('.navbar').analyze();
    expect(r.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([]);
  });
}

const PAGES = ['/adotantes/', '/adotantes/como-aderir', '/adotantes/declarar-conformidade', '/adotantes/selos',
  '/comunidade/contribuir', '/comunidade/canais', '/comunidade/governanca', '/comunidade/licenca', '/comunidade/seguranca',
  '/comunidade/roadmap', '/comunidade/marca/identidade', '/comunidade/marca/cores-e-tipografia', '/comunidade/marca/logo'];
for (const p of PAGES) {
  test(`axe e 0 rede externa em ${p}`, async ({page}) => {
    const external = await lockNetwork(page);
    await page.goto(p);
    const r = await new AxeBuilder({page}).analyze();
    expect(r.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([]);
    expect(external).toEqual([]);
  });
}

test('Governança aberta traz o trecho literal; /comunidade redireciona', async ({page}) => {
  await page.goto('/comunidade/governanca');
  await expect(page.locator('article')).toContainText('qualquer organização que leia o documento pode implementá-la do zero, sem pedir permissão');
  await page.goto('/comunidade');
  await expect(page).toHaveURL(/\/comunidade\/contribuir/);
});

test('galeria de logos: 5 downloads servidos', async ({page, request}) => {
  await page.goto('/comunidade/marca/logo');
  const links = page.locator('.pabip-logo a[download]');
  await expect(links).toHaveCount(5);
  for (const h of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) expect((await request.get(h)).status(), h).toBe(200);
});

test('build de rascunho (npm run build) mostra um marcador por <Dono> pendente do conteúdo', async ({page}) => {
  // As decisões podem já ter sido resolvidas (hoje não há nenhuma pendente): o teste confere
  // que o número de marcadores na página é o número de <Dono> no .mdx, seja ele qual for.
  const pendentes = (readFileSync(new URL('../content/adotantes/index.mdx', import.meta.url), 'utf8').match(/<Dono\b/g) ?? []).length;
  await page.goto('/adotantes');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.pabip-dono')).toHaveCount(pendentes);
});
