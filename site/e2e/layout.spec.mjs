// Verificação do layout MCP (subetapa 2.2; doc 03 §5.1 e §6 Fase 2).
import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isBlue, parseColor, readTokens} from '../scripts/lib/brand.mjs';

const SHOTS = fileURLToPath(new URL('../../docs-plano/impl/screens-2.2/', import.meta.url));
mkdirSync(SHOTS, {recursive: true});

const PAGES = [
  {name: 'introducao', path: '/docs/introducao', eyebrow: 'Comece aqui', spec: false, toc: true, badge: 'Informativo'},
  {name: 'spec-detalhe-do-evento', path: '/especificacao/rascunho/eixo-4/detalhe-do-evento', eyebrow: 'Eixo 4 · Analíticos de Imagem', spec: true, toc: true, badge: 'Normativo'},
];
const WIDTHS = [390, 1024, 1280, 1440];
const THEMES = ['light', 'dark'];

// Bloqueia tudo que não for localhost e registra a tentativa.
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

for (const pg of PAGES) {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      test(`${pg.name} @${width}px ${theme}`, async ({page}) => {
        await page.setViewportSize({width, height: 900});
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        const external = await lockNetwork(page);
        await page.goto(pg.path, {waitUntil: 'networkidle'});
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        const sidebar = page.locator('.theme-doc-sidebar-container');
        const toc = page.locator('.pabip-toc');
        const toggle = page.locator('.navbar__toggle');
        const desktop = width >= 997; // limite do Docusaurus (ver layout.css)
        if (desktop) await expect(sidebar).toBeVisible();
        else await expect(sidebar).toBeHidden();
        // Página sem H2/H3 (introdução provisória) não tem TOC, como no Docusaurus/MCP.
        if (width >= 1280 && pg.toc) await expect(toc).toBeVisible();
        else await expect(toc).toBeHidden();
        // 997-1279px: sem TOC nenhum (nem a recolhível), como no MCP.
        if (desktop && width < 1280) await expect(page.locator('.theme-doc-toc-mobile')).toBeHidden();
        if (width >= 1280 && pg.toc) await expect(toc.locator('.pabip-toc__title')).toHaveText('Nesta página');

        // Landmarks com os rótulos do MCP em pt-BR.
        await expect(page.locator('nav[aria-label="Principal"]')).toHaveCount(1);
        await expect(page.locator('nav[aria-label="Paginação"]')).toHaveCount(1);
        if (desktop) await expect(page.locator('nav[aria-label="Páginas"]')).toBeVisible();

        // Eyebrow = grupo da sidebar; página solta na raiz não tem.
        if (pg.eyebrow) await expect(page.locator('.pabip-eyebrow')).toHaveText(pg.eyebrow);
        else await expect(page.locator('.pabip-eyebrow')).toHaveCount(0);
        // 2.3: badge Normativo/Informativo uma vez, sem duplicar o eyebrow.
        await expect(page.locator('.pabip-badge')).toHaveText(pg.badge);
        await expect(page.locator('.pabip-eyebrow')).toHaveCount(pg.eyebrow ? 1 : 0);

        if (desktop) {
          // Navbar de 2 linhas: abas abaixo do logo; aba ativa destacada; versão só na spec.
          const brand = await page.locator('.navbar__brand').boundingBox();
          const tab = await page.locator('.navbar__items:not(.navbar__items--right) > .navbar__link').first().boundingBox();
          expect(tab.y).toBeGreaterThanOrEqual(brand.y + brand.height - 1);
          await expect(page.locator('.navbar__items:not(.navbar__items--right) > .navbar__link--active')).toHaveText(pg.spec ? 'Especificação' : 'Documentação');
          // Fase 6: com o snapshot v0.4 o seletor vira dropdown (rótulo + itens do menu).
          if (pg.spec) await expect(page.locator('a.pabip-version')).toHaveText('Rascunho (v0.5)');
          else await expect(page.locator('.navbar__inner').getByText('Rascunho (v0.5)')).toHaveCount(0);
          const hdr = await page.locator('.navbar').boundingBox();
          expect(Math.round(hdr.height)).toBe(113); // 4rem + 3rem + borda de 1px
          const sb = await sidebar.boundingBox();
          expect(Math.round(sb.width)).toBe(288); // 18rem (borda inclusa)
        } else {
          // Menu móvel: alvo ≥ 44px e aria-expanded.
          const box = await toggle.boundingBox();
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await toggle.click();
          await expect(toggle).toHaveAttribute('aria-expanded', 'true');
          await expect(page.locator('.navbar-sidebar')).toBeVisible();
          await expect(page.locator('.navbar-sidebar .menu__link').first()).toBeVisible();
          const item = await page.locator('.navbar-sidebar .menu__link').first().boundingBox();
          expect(item.height).toBeGreaterThanOrEqual(44);
          await page.waitForTimeout(500); // fim da transição do painel
          await page.screenshot({path: join(SHOTS, `${pg.name}-${width}-${theme}-menu.png`)});
          await page.keyboard.press('Escape');
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await expect(page.locator('.navbar-sidebar')).toBeHidden();
          await expect(toggle).toBeFocused();
        }
        if (width >= 1280 && pg.toc) {
          const t = await toc.boundingBox();
          expect(t.width).toBeLessThanOrEqual(19 * 16 - 32 + 1);
        }

        // Foco visível próprio.
        await page.goto(pg.path, {waitUntil: 'networkidle'});
        await page.keyboard.press('Tab');
        const skip = page.locator(':focus');
        await expect(skip).toHaveText('Pular para o conteúdo');
        await page.keyboard.press('Tab');
        const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
        expect(outline).toBe('solid');
        await page.mouse.click(1, 899);

        await page.screenshot({path: join(SHOTS, `${pg.name}-${width}-${theme}.png`)});

        const axe = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        const bad = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
        expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
        expect(external).toEqual([]);
      });
    }
  }
}

// Mermaid: só cores da marca (nenhum azul) nos dois temas.
for (const theme of THEMES) {
  test(`mermaid só com a paleta (${theme})`, async ({page}) => {
    await page.setViewportSize({width: 1280, height: 900});
    await page.emulateMedia({colorScheme: theme});
    const external = await lockNetwork(page);
    await page.goto('/qa/mermaid', {waitUntil: 'networkidle'});
    await expect(page.locator('.docusaurus-mermaid-container svg')).toHaveCount(2, {timeout: 20_000});
    const colors = await page.evaluate(() => {
      const out = new Set();
      for (const el of document.querySelectorAll('.docusaurus-mermaid-container svg *')) {
        const cs = getComputedStyle(el);
        for (const p of ['fill', 'stroke', 'color', 'backgroundColor']) out.add(cs[p]);
        if (el.tagName === 'stop') out.add(cs.stopColor); // stop-color só importa em <stop>
      }
      return [...out];
    });
    const blues = colors.filter((c) => {
      const rgb = parseColor(c);
      return rgb && isBlue(rgb);
    });
    expect(blues).toEqual([]);
    // Todas as cores opacas pertencem à paleta da marca.
    const palette = new Set(Object.entries(readTokens()).filter(([k]) => k.startsWith('--color-')).map(([, v]) => v.toUpperCase()));
    const hex = (c) => {
      const m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
      if (!m || (m[4] !== undefined && Number(m[4]) === 0)) return null;
      return '#' + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('').toUpperCase();
    };
    const offPalette = colors.map(hex).filter((h) => h && !palette.has(h));
    expect([...new Set(offPalette)]).toEqual([]);
    await page.locator('.docusaurus-mermaid-container').first().screenshot({path: join(SHOTS, `mermaid-${theme}.png`)});
    expect(external).toEqual([]);
  });
}
