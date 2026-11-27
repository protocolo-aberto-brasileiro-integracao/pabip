// check-contrast (subetapa 2.1; doc 03 §5.1): resolve as variáveis --ifm-* de
// src/css/brand.css para os tokens de marca/tokens.json (tema claro e escuro) e
// aplica as regras de MARCA.md §4.2.
// 2.2: cobre navbar, sidebar (menu), TOC, dropdown, eyebrow e o anel de foco
// (elemento não textual, ≥ 3:1); também proíbe hex em src/css/layout.css.
// 2.3: pares dos componentes (botão P-6, card, steps, badge, callouts, code group,
// accordion) e cor literal proibida em src/css/components.css. Exceção registrada:
// borda âmbar do callout de atenção no claro (2,77:1) só avisa.
// Uso: node scripts/check-contrast.mjs [brand.css]
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {contrast, cssVars, readTokens} from './lib/brand.mjs';
import {reporter} from './lib/check-util.mjs';

const r = reporter('check-contrast');
const file = join(SITE_DIR, process.argv[2] || 'src/css/brand.css');
const src = readFileSync(file, 'utf8');
const tokens = readTokens();
const NAME = Object.fromEntries(Object.entries(tokens).filter(([k]) => k.startsWith('--color-')).map(([k, v]) => [v.toUpperCase(), k.slice(8)]));

const noComments = src.replace(/\/\*[\s\S]*?\*\//g, '');
for (const m of noComments.matchAll(/#[0-9a-f]{3,8}\b/gi)) r.error(`hex literal ${m[0]} em brand.css: use só var(--color-*) da marca`);
// CSS de layout (2.2) também não pode ter cor literal.
for (const css of ['layout.css', 'components.css']) {
  let cssSrc = '';
  try { cssSrc = readFileSync(join(SITE_DIR, 'src/css', css), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); } catch { r.error(`src/css/${css} não encontrado`); }
  for (const m of cssSrc.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/gi)) r.error(`cor literal ${m[0]} em ${css}: use só var(--color-*) ou var(--ifm-*/--pabip-*)`);
}

function block(sel) {
  const re = new RegExp(`(^|\\n)\\s*${sel.replace(/[[\]'()]/g, '\\$&')}\\s*\\{([^}]*)\\}`);
  const m = noComments.match(re);
  if (!m) r.error(`bloco ${sel} não encontrado em brand.css`);
  return m ? cssVars(m[2]) : {};
}
const light = block(':root');
const dark = {...light, ...block("[data-theme='dark']")};

function resolve(theme, v, depth = 0) {
  const m = v && v.match(/^var\((--[\w-]+)\)$/);
  if (!m || depth > 5) return null;
  if (m[1].startsWith('--color-')) return tokens[m[1]] ? tokens[m[1]].toUpperCase() : null;
  return resolve(theme, theme[m[1]], depth + 1);
}

const TEXT = ['--ifm-font-color-base', '--ifm-heading-color', '--ifm-font-color-secondary', '--ifm-link-color', '--ifm-color-primary', '--ifm-menu-color-active',
  // 2.2: navegação
  '--ifm-color-content', '--ifm-color-content-secondary', '--ifm-navbar-link-color', '--ifm-navbar-link-hover-color', '--ifm-navbar-link-active-color',
  '--ifm-menu-color', '--ifm-toc-link-color', '--ifm-dropdown-link-color', '--pabip-eyebrow-color', '--pabip-tab-active-color'];
const BG = ['--ifm-background-color', '--ifm-background-surface-color', '--ifm-code-background', '--ifm-pre-background',
  '--ifm-navbar-background-color', '--ifm-menu-color-background-active', '--ifm-menu-color-background-hover', '--ifm-dropdown-background-color', '--ifm-dropdown-hover-background-color'];
// Elementos não textuais (WCAG 1.4.11): anel de foco ≥ 3:1 contra todo fundo.
const NON_TEXT = ['--pabip-focus-ring'];
const PAIRS = [];
for (const t of TEXT) for (const b of BG) PAIRS.push([t, b]);
PAIRS.push(['--ifm-code-color', '--ifm-code-background'], ['--ifm-code-color', '--ifm-pre-background']);
for (const c of ['primary', 'secondary', 'success', 'info', 'warning', 'danger']) PAIRS.push([`--ifm-color-${c}-contrast-foreground`, `--ifm-color-${c}-contrast-background`]);
// 2.3: componentes (texto ≥ 4,5:1).
const PAGE = '--ifm-background-color';
PAIRS.push(
  ['--pabip-btn-primary-fg', '--pabip-btn-primary-bg'], ['--pabip-btn-secondary-fg', PAGE],
  ['--pabip-card-title', '--pabip-card-bg'], ['--pabip-card-text', '--pabip-card-bg'],
  ['--pabip-step-fg', '--pabip-step-bg'],
  ['--pabip-badge-normativo-fg', '--pabip-badge-normativo-bg'], ['--pabip-badge-informativo-fg', '--pabip-badge-informativo-bg'],
  ['--pabip-callout-fg', '--pabip-callout-bg'], ['--ifm-link-color', '--pabip-callout-bg'],
  ['--pabip-code-tab-fg', '--pabip-code-tab-bg'], ['--pabip-code-tab-active-fg', '--pabip-code-tab-bg'],
  ['--pabip-accordion-fg', PAGE], ['--ifm-heading-color', '--pabip-step-bg'],
  // Fase 5: selos de conformidade/signatário (MARCA.md §8.1: branco sobre verde-no).
  ['--pabip-selo-fg', '--pabip-selo-bg'],
  // Fase 5: busca local (resultado, destaque do termo, texto auxiliar).
  ['--search-local-hit-color', '--search-local-hit-background'], ['--search-local-highlight-color', '--search-local-hit-background'],
  ['--search-local-muted-color', '--search-local-modal-background'], ['--search-local-hit-color', '--search-local-modal-background'],
  // resultado selecionado: fundo = --search-local-highlight-color, texto = --search-local-hit-active-color.
  ['--search-local-hit-active-color', '--search-local-highlight-color'],
);
// 2.3: elementos não textuais dos componentes (≥ 3:1): limite do botão, ícones, bordas de callout, indicador da aba.
const NON_TEXT_PAIRS = [
  ['--pabip-btn-primary-bg', PAGE], ['--pabip-btn-secondary-fg', PAGE],
  ['--pabip-card-icon', '--pabip-card-bg'], ['--pabip-card-border-hover', '--pabip-card-bg'],
  ['--pabip-badge-normativo-fg', PAGE], ['--pabip-badge-informativo-fg', PAGE],
  ['--pabip-callout-icon', '--pabip-callout-bg'],
  ...['note', 'tip', 'info', 'warning', 'danger'].map((k) => [`--pabip-callout-${k}-border`, PAGE]),
  ['--pabip-code-tab-indicator', '--pabip-code-tab-bg'], ['--pabip-accordion-icon', PAGE],
  ['--pabip-focus-ring', '--pabip-card-bg'], ['--pabip-focus-ring', '--pabip-code-tab-bg'],
];
// Exceções registradas (decisão de marca pendente com a designer): avisam, não falham.
const EXCEPTIONS = new Set(['claro --pabip-callout-warning-border --ifm-background-color']);

const LIGHT_BG = new Set([tokens['--color-branco'], tokens['--color-nevoa']].map((x) => x.toUpperCase()));
const G = tokens['--color-grafite'].toUpperCase(), VA = tokens['--color-verde-ativo'].toUpperCase(), VN = tokens['--color-verde-no'].toUpperCase(), AM = tokens['--color-ambar-atencao'].toUpperCase(), BR = tokens['--color-branco'].toUpperCase();

let n = 0;
for (const [label, theme] of [['claro', light], ['escuro', dark]]) {
  // Verde Ativo nunca como texto ou elemento sobre claro: no tema claro nenhuma --ifm-* pode resolver para ele.
  if (label === 'claro') for (const k of Object.keys(theme)) if (/^--(ifm|pabip)-/.test(k) && resolve(theme, theme[k]) === VA) r.error(`[claro] ${k} = verde-ativo: Verde Ativo nunca como texto/elemento sobre claro (MARCA.md §4.2)`);
  for (const [t, b] of PAIRS) {
    const fg = resolve(theme, theme[t]), bg = resolve(theme, theme[b]);
    if (!fg || !bg) {
      r.error(`[${label}] par ${t} / ${b} não resolve para tokens da marca`);
      continue;
    }
    n++;
    const ratio = contrast(fg, bg);
    const desc = `[${label}] ${t} (${NAME[fg]}) sobre ${b} (${NAME[bg]}) = ${ratio.toFixed(2)}:1`;
    if (fg === VA && LIGHT_BG.has(bg)) r.error(`${desc}: Verde Ativo nunca como texto sobre claro`);
    else if (fg === VN && bg === G) r.error(`${desc}: Verde Nó nunca como texto sobre grafite`);
    else if (fg === AM && bg === BR) r.error(`${desc}: âmbar nunca como texto sobre branco`);
    else if (ratio < 4.5) r.error(`${desc}: texto abaixo de 4,5:1`);
  }
  for (const t of NON_TEXT) for (const b of BG) {
    const fg = resolve(theme, theme[t]), bg = resolve(theme, theme[b]);
    if (!fg || !bg) {
      r.error(`[${label}] par ${t} / ${b} não resolve para tokens da marca`);
      continue;
    }
    n++;
    const ratio = contrast(fg, bg);
    if (ratio < 3) r.error(`[${label}] ${t} (${NAME[fg]}) sobre ${b} (${NAME[bg]}) = ${ratio.toFixed(2)}:1: foco abaixo de 3:1`);
  }
  for (const [t, b] of NON_TEXT_PAIRS) {
    const fg = resolve(theme, theme[t]), bg = resolve(theme, theme[b]);
    if (!fg || !bg) {
      r.error(`[${label}] par ${t} / ${b} não resolve para tokens da marca`);
      continue;
    }
    n++;
    const ratio = contrast(fg, bg);
    const desc = `[${label}] ${t} (${NAME[fg]}) sobre ${b} (${NAME[bg]}) = ${ratio.toFixed(2)}:1`;
    if (fg === VA && LIGHT_BG.has(bg)) r.error(`${desc}: Verde Ativo nunca como elemento sobre claro`);
    else if (ratio < 3 && EXCEPTIONS.has(`${label} ${t} ${b}`)) r.warn(`${desc}: abaixo de 3:1, exceção registrada (pendente com a designer)`);
    else if (ratio < 3) r.error(`${desc}: elemento não textual abaixo de 3:1`);
  }
}
r.finish(`${n} pares (texto ≥ 4,5:1; foco e elementos ≥ 3:1) nos temas claro e escuro e regras de MARCA.md §4.2 respeitadas`);
