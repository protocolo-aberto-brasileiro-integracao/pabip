// check-brand (subetapa 2.1; doc 03 §6, bloco "check-brand"): varre a saída do build
// e falha se encontrar marca antiga, fontes proibidas, CDN de fontes, azuis em
// CSS/SVG ou requisições a domínio externo em HTML/CSS.
// Uso: node scripts/check-brand.mjs [dir]   (padrão: build/)
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {BLUE_NAME_RE, cssVars, isBlue, parseColor} from './lib/brand.mjs';
import {reporter} from './lib/check-util.mjs';

const r = reporter('check-brand');
const OUT = join(SITE_DIR, process.argv[2] || 'build');
if (!existsSync(OUT)) {
  r.error(`saída não encontrada: ${OUT} (rode o build)`);
  r.finish('');
}

// Padrões proibidos (doc 03 §6). "IBM Plex Mono" é permitido (MARCA.md §5.1).
const FORBIDDEN = /009C3B|1A1D24|B5552F|1E8E5A|verde-protocolo|verde-sinal|terracota|IBM Plex Sans|IBM Plex Serif|Saans|fonts\.googleapis|fonts\.gstatic/gi;
// Swagger UI (Fase 3, §4.4-3) terá CSS próprio com azuis: isento só da busca de azuis.
const BLUE_EXEMPT = (rel) => rel.startsWith('api/');
const TEXT_EXT = /\.(html|css|js|mjs|svg|txt|xml|json|md|map)$/i;

// Defaults do Infima que trazem azul são aceitos SÓ se brand.css redefine a variável.
const brandVars = new Set(Object.keys(cssVars(readFileSync(join(SITE_DIR, 'src/css/brand.css'), 'utf8'))));

function* walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

const lineOf = (t, i) => t.slice(0, i).split('\n').length;
let files = 0, blueAllowed = 0;
const COLOR = new RegExp(`#[0-9a-f]{8}\\b|#[0-9a-f]{6}\\b|#[0-9a-f]{3,4}\\b|rgba?\\([^)]*\\)|hsla?\\([^)]*\\)|${BLUE_NAME_RE.source}`, 'gi');

function scanBlues(rel, text) {
  for (const m of text.matchAll(COLOR)) {
    const rgb = parseColor(m[0]);
    if (!rgb || !isBlue(rgb)) continue;
    // Declaração que contém a cor: do último ; { } até ela.
    const start = Math.max(text.lastIndexOf(';', m.index), text.lastIndexOf('{', m.index), text.lastIndexOf('}', m.index)) + 1;
    const prop = text.slice(start, m.index).match(/^\s*(--[\w-]+)\s*:/);
    if (prop && prop[1].startsWith('--ifm-') && brandVars.has(prop[1])) {
      blueAllowed++;
      continue;
    }
    // Fase 5 (busca local): azul só como FALLBACK de var(--search-local-*, …) que
    // brand.css redefine; o fallback nunca é usado. Outras cores continuam proibidas.
    // A cor tem de estar DENTRO do fallback (o var() ainda não fechou), não em
    // qualquer lugar da mesma declaração (ex.: segundo stop de um gradiente).
    const decl = text.slice(start, m.index);
    const fb = [...decl.matchAll(/var\(\s*(--search-local-[\w-]+)\s*,/g)].at(-1);
    let inside = !!fb;
    if (fb) {
      let depth = 0;
      for (const ch of decl.slice(fb.index + fb[0].length)) {
        if (ch === '(') depth++;
        else if (ch === ')' && --depth < 0) { inside = false; break; }
      }
    }
    if (inside && brandVars.has(fb[1])) {
      blueAllowed++;
      continue;
    }
    r.error(`${rel}:${lineOf(text, m.index)}: azul ${m[0]}${prop ? ` em ${prop[1]} (não redefinida em brand.css)` : ''}`);
  }
}

const EXTERNAL = /^https?:\/\/(?!localhost[:/]|127\.0\.0\.1)/i;
function scanExternal(rel, text, isCss) {
  const refs = [];
  if (isCss) for (const m of text.matchAll(/url\(\s*['"]?([^'")\s]+)|@import\s+['"]([^'"]+)/gi)) refs.push([m[1] || m[2], m.index]);
  else {
    // Recursos carregados pelo navegador (não links de conteúdo <a href>).
    for (const m of text.matchAll(/<(script|img|iframe|source|link)\b[^>]*?\s(?:src|href)=["']?([^"'\s>]+)/gi)) {
      const tag = m[0];
      if (m[1].toLowerCase() === 'link' && /rel=["']?(canonical|alternate)/i.test(tag)) continue;
      refs.push([m[2], m.index]);
    }
    for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) scanExternal(rel, m[1], true);
  }
  for (const [u, i] of refs) if (EXTERNAL.test(u) || u.startsWith('//')) r.error(`${rel}:${lineOf(text, i)}: requisição externa ${u}`);
}

for (const f of walk(OUT)) {
  const rel = relative(OUT, f);
  if (!TEXT_EXT.test(f)) continue;
  files++;
  const text = readFileSync(f, 'utf8');
  for (const m of text.matchAll(FORBIDDEN)) r.error(`${rel}:${lineOf(text, m.index)}: padrão proibido "${m[0]}"`);
  if (/\.(css|svg)$/i.test(f) && !BLUE_EXEMPT(rel)) scanBlues(rel, text);
  if (/\.html$/i.test(f) && !BLUE_EXEMPT(rel)) {
    for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|style="([^"]*)"/gi)) scanBlues(rel, m[1] || m[2]);
  }
  if (/\.css$/i.test(f)) scanExternal(rel, text, true);
  else if (/\.html$/i.test(f) && !BLUE_EXEMPT(rel)) scanExternal(rel, text, false);
}
r.finish(`${files} arquivos de ${relative(SITE_DIR, OUT)}/ sem marca antiga, sem azul e sem recurso externo (${blueAllowed} default(s) Infima azuis sobrescritos por brand.css)`);
