// Aba Documentação (subetapas 3.1 e 3.2): rotas, sidebar (grupos/ordem do doc
// 02 §3.1, com o subgrupo do guia e Ferramentas), eyebrow + badge, links
// internos, trechos literais do Preâmbulo, Mermaid sem azul, placeholders
// ausentes no build de release, axe e rede só local. 3.2: guia "Receber
// leituras de placa", Swagger UI (iframe autocontido), catálogo de erros e
// OpenAPI gerados na Especificação.
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {isBlue, parseColor} from '../scripts/lib/brand.mjs';

const PAGES = [
  {path: '/docs/introducao', label: 'O que é o PABIP?', eyebrow: 'Comece aqui', h1: 'O que é o Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública (PABIP)?'},
  {path: '/docs/sobre/por-que-pabip', label: 'Por que o PABIP', eyebrow: 'Sobre o PABIP', h1: 'Por que um padrão aberto de integração público-privada', literal: ['art. 144', 'é desenhado para crescer', 'O PABIP é essa ponte.']},
  {path: '/docs/sobre/arquitetura', label: 'Arquitetura', eyebrow: 'Sobre o PABIP', h1: 'Visão geral da arquitetura', literal: ['Na sua versão inicial, o PABIP cobre cinco eixos'], mermaid: 1},
  {path: '/docs/sobre/entes-e-fluxos', label: 'Entes e fluxos', eyebrow: 'Sobre o PABIP', h1: 'Entes Público e Privado e os sentidos do fluxo', mermaid: 1},
  {path: '/docs/sobre/deteccao-e-identificacao', label: 'Detecção e identificação', eyebrow: 'Sobre o PABIP', h1: 'Detecção e identificação: quem faz o quê', mermaid: 1},
  {path: '/docs/sobre/privacidade', label: 'Privacidade por construção', eyebrow: 'Sobre o PABIP', h1: 'Privacidade por construção (LGPD)'},
  {path: '/docs/sobre/perfis-e-capacidades', label: 'Perfis e capacidades', eyebrow: 'Sobre o PABIP', h1: 'Perfis de conformidade e capabilities', mermaid: 1},
  {path: '/docs/sobre/versionamento', label: 'Versionamento', eyebrow: 'Sobre o PABIP', h1: 'Versionamento e ciclo de vida do protocolo'},
  {path: '/docs/implementar/por-onde-comecar', label: 'Por onde começar', eyebrow: 'Implementar', h1: 'Por onde começar a implementar'},
  // 3.2: guia migrado do PDF (subgrupo colapsável; eyebrow = grupo-pai).
  {path: '/docs/implementar/leituras-de-placa/visao-geral', label: 'Visão geral', eyebrow: 'Implementar', h1: 'Receber leituras de placa: visão geral e pré-requisitos', mermaid: 1, guide: true},
  {path: '/docs/implementar/leituras-de-placa/passo-1-autenticacao', label: 'Passo 1 · Autenticação', eyebrow: 'Implementar', h1: 'Passo 1 — Autenticação (você emite e valida a key)', guide: true, codeGroups: 1},
  {path: '/docs/implementar/leituras-de-placa/passo-2-receber-batch', label: 'Passo 2 · Receber o batch', eyebrow: 'Implementar', h1: 'Passo 2 — Receber o batch de placas', guide: true, codeGroups: 2},
  {path: '/docs/implementar/leituras-de-placa/passo-3-detalhe', label: 'Passo 3 · Consultar o detalhe', eyebrow: 'Implementar', h1: 'Passo 3 — Consultar o detalhe do evento (opcional)', guide: true, codeGroups: 1},
  {path: '/docs/implementar/leituras-de-placa/passo-4-sensor-node', label: 'Passo 4 · Resolver o sensor node', eyebrow: 'Implementar', h1: 'Passo 4 — Resolver o sensor node (opcional)', guide: true, codeGroups: 2},
  {path: '/docs/implementar/leituras-de-placa/checklist', label: 'Checklist', eyebrow: 'Implementar', h1: 'Checklist de implementação', guide: true},
  {path: '/docs/ferramentas/swagger-ui', label: 'Swagger UI', eyebrow: 'Ferramentas', h1: 'Testar a API com o Swagger UI', swagger: true},
  {path: '/docs/faq', label: 'Perguntas frequentes', eyebrow: 'Ajuda', h1: 'Perguntas frequentes'},
];
const GROUPS = ['Comece aqui', 'Sobre o PABIP', 'Implementar', 'Ferramentas', 'Ajuda'];
const GUIDE = 'Receber leituras de placa';
// Spec › Referência gerada na 3.2 (derive-errors e OpenAPI).
const SPEC_REF = [
  {path: '/especificacao/rascunho/referencia/erros', h1: 'Catálogo de erros do protocolo'},
  {path: '/especificacao/rascunho/referencia/openapi-leituras-de-placa', h1: 'Referência OpenAPI: recebendo leituras de placa (Ente Público)'},
];
const API = {html: '/api/pabip-recebendo-leituras-de-placa.html', yaml: '/api/pabip-recebendo-leituras-de-placa.openapi.yaml'};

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

// O conteúdo do iframe do Swagger UI tem CSS/HTML próprios (isento, doc 03 §4.4-3):
// o axe avalia a página do site com o iframe excluído; o iframe tem title.
async function axe(page, exclude = []) {
  let b = new AxeBuilder({page});
  for (const e of exclude) b = b.exclude(e);
  const res = await b.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return res.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
}

test('sidebar da Documentação: grupos e ordem do doc 02 §3.1', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  await page.goto('/docs/introducao', {waitUntil: 'networkidle'});
  const sidebar = page.locator('nav[aria-label="Páginas"]');
  const groups = await sidebar.locator('.theme-doc-sidebar-item-category-level-1 > .menu__list-item-collapsible').allInnerTexts();
  expect(groups.map((g) => g.trim())).toEqual(GROUPS);
  // Subgrupo do guia: colapsável e fechado fora do guia.
  const sub = sidebar.locator('.theme-doc-sidebar-item-category-level-2', {hasText: GUIDE});
  await expect(sub).toHaveCount(1);
  await expect(sub).toHaveClass(/menu__list-item--collapsed/);
  const labels = (await sidebar.locator('.theme-doc-sidebar-item-link a.menu__link').allInnerTexts()).map((t) => t.trim());
  expect(labels).toEqual(PAGES.filter((p) => !p.guide).map((p) => p.label));
  // Dentro do guia, o subgrupo abre e a ordem completa aparece.
  await page.goto('/docs/implementar/leituras-de-placa/passo-2-receber-batch', {waitUntil: 'networkidle'});
  await expect(sub).not.toHaveClass(/menu__list-item--collapsed/);
  const all = (await sidebar.locator('.theme-doc-sidebar-item-link a.menu__link').allInnerTexts()).map((t) => t.trim());
  expect(all).toEqual(PAGES.map((p) => p.label));
});

test('cards e "Por onde começar" levam ao guia (3.2)', async ({page}) => {
  await page.goto('/docs/introducao', {waitUntil: 'networkidle'});
  await expect(page.locator('a.pabip-card', {hasText: GUIDE})).toHaveAttribute('href', '/docs/implementar/leituras-de-placa/visao-geral');
  await page.goto('/docs/implementar/por-onde-comecar', {waitUntil: 'networkidle'});
  const row = page.locator('article tr', {hasText: 'receber leituras de placa'});
  await expect(row.locator('a[href="/docs/implementar/leituras-de-placa/visao-geral"]')).toHaveCount(1);
});

for (const pg of PAGES) {
  test(`rota ${pg.path}: H1, eyebrow, badge, links internos`, async ({page, request}) => {
    await page.setViewportSize({width: 1280, height: 900});
    const external = await lockNetwork(page);
    const res = await page.goto(pg.path, {waitUntil: 'networkidle'});
    expect(res.status()).toBe(200);
    await expect(page.locator('article h1')).toHaveText(pg.h1);
    await expect(page.locator('.pabip-eyebrow')).toHaveText(pg.eyebrow);
    await expect(page.locator('.pabip-badge')).toHaveText('Informativo');
    // Rótulo curto na sidebar, item ativo.
    await expect(page.locator('nav[aria-label="Páginas"] a[aria-current="page"]')).toHaveText(pg.label);
    for (const t of pg.literal ?? []) await expect(page.locator('article')).toContainText(t);
    if (pg.codeGroups) {
      // Code groups HTTP / JSON / cURL (padrão MCP).
      await expect(page.locator('article .pabip-code-group')).toHaveCount(pg.codeGroups);
      const tabs = (await page.locator('article .pabip-code-group').first().locator('[role="tab"]').allInnerTexts()).map((t) => t.trim());
      expect(tabs).toEqual(['HTTP', 'JSON', 'cURL']);
    }
    if (pg.guide) {
      // Toda página do guia remete à Especificação e não leva o nome divergente do PDF (D-01).
      expect(await page.locator('article a[href^="/especificacao/rascunho/"]').count()).toBeGreaterThan(2);
      await expect(page.locator('body')).not.toContainText('Protocolo Aberto de Integrações');
      await expect(page.locator('body')).not.toContainText('gabriel.com.br');
    }
    // Cards "Próximos passos" (exceto a intro, que usa os grupos Implementar/Aprender/Participar).
    if (pg.path !== '/docs/introducao') await expect(page.locator('h2#próximos-passos + .pabip-cards a.pabip-card')).toHaveCount(2);
    // Nenhum placeholder de dono no build de release.
    await expect(page.locator('.pabip-dono')).toHaveCount(0);
    // Todos os links internos do artigo respondem 200 (e âncoras existem na página de destino).
    const hrefs = [...new Set(await page.locator('article a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href'))))];
    expect(hrefs.length).toBeGreaterThan(2);
    for (const h of hrefs) {
      const [path, hash] = h.split('#');
      const r = await request.get(path);
      expect(r.status(), h).toBe(200);
      if (hash) {
        const id = decodeURIComponent(hash).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        expect(await r.text(), h).toMatch(new RegExp(`id="?${id}"?[\\s>]`)); // HTML minificado: aspas opcionais
      }
    }
    expect(external).toEqual([]);
  });
}

for (const pg of PAGES) {
  for (const theme of ['light', 'dark']) {
    for (const width of [390, 1280]) {
      test(`axe ${pg.path} @${width}px ${theme}`, async ({page}) => {
        await page.setViewportSize({width, height: 900});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        const external = await lockNetwork(page);
        await page.goto(pg.path, {waitUntil: 'networkidle'});
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        if (pg.mermaid) await expect(page.locator('.docusaurus-mermaid-container svg')).toHaveCount(pg.mermaid, {timeout: 20_000});
        await page.locator('details.pabip-accordion').evaluateAll((ds) => ds.forEach((d) => (d.open = true)));
        expect(await axe(page, pg.swagger ? ['iframe'] : [])).toEqual([]);
        expect(external).toEqual([]);
      });
    }
  }
}

// --- 3.2: Swagger UI, catálogo de erros e OpenAPI ---

test('Swagger UI: iframe autocontido renderiza as 4 operações sem rede externa', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 900});
  const external = await lockNetwork(page); // page.route cobre também as requisições do iframe
  await page.goto('/docs/ferramentas/swagger-ui', {waitUntil: 'networkidle'});
  const iframe = page.locator('iframe.pabip-api-embed__frame');
  await expect(iframe).toHaveAttribute('src', API.html);
  await expect(iframe).toHaveAttribute('title', /Swagger UI/);
  const frame = page.frameLocator('iframe.pabip-api-embed__frame');
  await expect(frame.locator('.swagger-ui .opblock')).toHaveCount(4, {timeout: 20_000});
  // servers da cópia: só placeholders neutros (D-09)
  const servers = await frame.locator('.servers select option').allInnerTexts();
  expect(servers.map((t) => t.split(' ')[0].trim())).toEqual(['https://ente-publico.tld', 'https://ente-privado.tld']);
  await expect(page.locator('.pabip-api-embed a[download]')).toHaveAttribute('href', API.yaml);
  expect(external).toEqual([]);
});

test('cópia publicada do OpenAPI: yaml e html neutros; serve.py não publicado', async ({request}) => {
  const y = await request.get(API.yaml);
  expect(y.status()).toBe(200);
  const yt = await y.text();
  expect(yt).toContain('x-protocol-version: v0.5');
  expect(yt).not.toMatch(/gabriel\.com\.br|localhost|serve\.py/);
  const h = await request.get(API.html);
  expect(h.status()).toBe(200);
  const spec = JSON.parse((await h.text()).match(/<script id="pabip-spec" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  expect(spec.servers.map((x) => x.url)).toEqual(['https://ente-publico.tld', 'https://ente-privado.tld']);
  for (const f of ['/api/serve.py', '/serve.py']) expect((await request.get(f)).status()).toBe(404);
});

for (const pg of SPEC_REF) {
  test(`spec gerada ${pg.path}: H1, badge, sem aviso "pendente", links de seção`, async ({page, request}) => {
    await page.setViewportSize({width: 1280, height: 900});
    const external = await lockNetwork(page);
    expect((await page.goto(pg.path, {waitUntil: 'networkidle'})).status()).toBe(200);
    await expect(page.locator('article h1')).toHaveText(pg.h1);
    await expect(page.locator('.pabip-eyebrow')).toHaveText('Referência');
    await expect(page.locator('.pabip-badge')).toHaveText('Informativo');
    await expect(page.locator('article')).not.toContainText('pendente');
    const hrefs = [...new Set(await page.locator('article a[href*="#sec-"]').evaluateAll((as) => as.map((a) => a.getAttribute('href'))))];
    expect(hrefs.length).toBeGreaterThan(3);
    for (const href of hrefs) {
      const [path, hash] = href.split('#');
      const r = await request.get(path);
      expect(r.status(), href).toBe(200);
      expect(await r.text(), href).toMatch(new RegExp(`id="?${hash}"?[\\s>]`));
    }
    expect(external).toEqual([]);
  });
}

test('catálogo de erros: um type por linha, HTTP e aviso A-01', async ({page}) => {
  await page.goto('/especificacao/rascunho/referencia/erros', {waitUntil: 'networkidle'});
  const types = (await page.locator('article table tbody tr td:first-child code').allInnerTexts()).map((t) => t.trim());
  expect(types.length).toBe(14);
  expect(new Set(types).size).toBe(types.length); // unido por type
  for (const t of ['invalid_api_key', 'rate_limited', 'event-not-found', 'event-expired', 'insufficient-scope', 'insufficient_scope']) expect(types).toContain(t);
  await expect(page.locator('article .theme-admonition-warning')).toContainText('A-01');
});

test('OpenAPI · Leituras de placa: 4 endpoints com seções e download', async ({page, request}) => {
  await page.goto('/especificacao/rascunho/referencia/openapi-leituras-de-placa', {waitUntil: 'networkidle'});
  const rows = page.locator('article table tbody tr');
  await expect(rows).toHaveCount(4);
  for (let i = 0; i < 4; i++) expect(await rows.nth(i).locator('a[href*="#sec-"]').count()).toBeGreaterThan(0);
  const dl = page.locator(`article a[href="${API.yaml}"]`);
  await expect(dl).toHaveCount(1);
  expect((await request.get(API.yaml)).status()).toBe(200);
});

for (const pg of SPEC_REF) {
  for (const theme of ['light', 'dark']) {
    for (const width of [390, 1280]) {
      test(`axe ${pg.path} @${width}px ${theme}`, async ({page}) => {
        await page.setViewportSize({width, height: 900});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        const external = await lockNetwork(page);
        await page.goto(pg.path, {waitUntil: 'networkidle'});
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        expect(await axe(page)).toEqual([]);
        expect(external).toEqual([]);
      });
    }
  }
}

for (const theme of ['light', 'dark']) {
  test(`diagramas da Documentação sem azul (${theme})`, async ({page}) => {
    await page.setViewportSize({width: 1280, height: 900});
    await page.emulateMedia({colorScheme: theme});
    for (const pg of PAGES.filter((p) => p.mermaid)) {
      await page.goto(pg.path, {waitUntil: 'networkidle'});
      await expect(page.locator('.docusaurus-mermaid-container svg')).toHaveCount(pg.mermaid, {timeout: 20_000});
      const colors = await page.evaluate(() => {
        const out = new Set();
        for (const el of document.querySelectorAll('.docusaurus-mermaid-container svg *')) {
          const cs = getComputedStyle(el);
          for (const p of ['fill', 'stroke', 'color']) out.add(cs[p]);
        }
        return [...out];
      });
      const blues = colors.filter((c) => {
        const rgb = parseColor(c);
        return rgb && isBlue(rgb);
      });
      expect(blues, pg.path).toEqual([]);
    }
  });
}
