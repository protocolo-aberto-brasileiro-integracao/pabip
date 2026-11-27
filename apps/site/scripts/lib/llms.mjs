// Camada "agentes e máquinas" (Fase 4; doc 01 §1.5; doc 03 §3).
// Converte a fonte de uma página (.md/.mdx de content/ ou .generated/spec/) em
// Markdown legível, sem JSX/MDX: admonitions → alertas `> [!NOTE]`, Cards →
// blockquote com link em negrito, Steps → lista numerada, Accordion/CodeGroup/
// TabItem → rótulo em negrito + conteúdo, <Dono> omitido em release, trechos
// importados do PROTOCOLO.md (partials) resolvidos inline e links internos →
// absolutos-de-site com .md. Função pura: (texto, contexto) → texto.
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import yaml from 'js-yaml';
import {mdUrlFor} from '../../src/lib/md-url.mjs';
import {countNormative} from './normative.mjs';

export {mdUrlFor};

// Fase 5: mesmos dados dos componentes (src/components) para o .md gêmeo.
const LOGOS = [
  {file: 'logo-horizontal.svg', label: 'Símbolo + wordmark, para fundo claro'},
  {file: 'logo-horizontal-negativo.svg', label: 'Símbolo + wordmark, para fundo escuro (grafite)'},
  {file: 'simbolo.svg', label: 'Símbolo isolado, fundo transparente'},
  {file: 'simbolo-negativo.svg', label: 'Símbolo sobre grafite (quadrado, com margem de proteção)'},
  {file: 'favicon.svg', label: 'Favicon / app icon (símbolo sobre grafite)'},
];
const COLOR_ROLES = {grafite: 'marca', 'verde-no': 'marca', 'verde-ativo': 'marca'};
const marcaTokens = (siteDir) => JSON.parse(readFileSync(join(siteDir, '..', '..', 'marca', 'tokens.json'), 'utf8'));
export const MANIFEST_FILE = '.docusaurus/pabip-llms-manifest.json';
export const INDEX_LINE = '> Índice completo da documentação em [/llms.txt](/llms.txt). Use-o para descobrir todas as páginas antes de seguir explorando.';
export const PARTIAL_BEGIN = '<!-- início do trecho literal de PROTOCOLO.md -->';
export const PARTIAL_END = '<!-- fim do trecho literal de PROTOCOLO.md -->';

const ALERT = {note: 'NOTE', info: 'NOTE', tip: 'TIP', warning: 'WARNING', caution: 'CAUTION', danger: 'CAUTION', important: 'IMPORTANT'};
const FENCE = /^\s*(`{3,}|~{3,})/;

export function splitFrontMatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return {fm: {}, body: raw};
  return {fm: yaml.load(m[1]) ?? {}, body: raw.slice(m[0].length)};
}

function parseAttrs(s) {
  const attrs = {};
  const re = /([A-Za-z_][\w-]*)(?:=(?:"([^"]*)"|'([^']*)'|\{([^}]*)\}))?/g;
  for (const m of (s ?? '').matchAll(re)) {
    let v = m[2] ?? m[3] ?? m[4];
    if (v === undefined) v = true;
    else if (m[4] !== undefined) v = /^\d+$/.test(v.trim()) ? Number(v) : v.trim() === 'true' ? true : v.trim() === 'false' ? false : v.trim().replace(/^['"]|['"]$/g, '');
    attrs[m[1]] = v;
  }
  return attrs;
}

function dedent(lines) {
  const ind = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const n = ind.length ? Math.min(...ind) : 0;
  return lines.map((l) => l.slice(Math.min(n, l.match(/^ */)[0].length)));
}
const indent = (lines, pad) => lines.map((l) => (l.trim() ? pad + l : ''));
const quote = (lines) => lines.map((l) => (l.trim() ? `> ${l}` : '>'));
const trimBlank = (lines) => {
  let a = 0, b = lines.length;
  while (a < b && !lines[a].trim()) a++;
  while (b > a && !lines[b - 1].trim()) b--;
  return lines.slice(a, b);
};
const block = (lines) => ['', ...trimBlank(lines), ''];

/** Fim do bloco de componente `<Name …>` aberto na linha i (respeita aninhamento e cercas). */
function findClose(lines, i, name) {
  let depth = 0, fence = null;
  for (let j = i; j < lines.length; j++) {
    const f = lines[j].match(FENCE);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; continue; }
    if (fence) continue;
    if (new RegExp(`^\\s*<${name}(\\s[^>]*)?>\\s*$`).test(lines[j])) depth++;
    if (new RegExp(`^\\s*</${name}>\\s*$`).test(lines[j])) { depth--; if (depth === 0) return j; }
  }
  return -1;
}

export function createConverter(ctx) {
  // ctx: {file (abs), siteDir, permalink, routesBySource: Map(abs→permalink), permalinks:Set, draft, errors:[]}
  const errors = ctx.errors ?? (ctx.errors = []);
  const imports = new Map();

  function rewriteUrl(url, baseFile) {
    if (/^(https?:|mailto:|tel:|#|data:)/.test(url)) return url;
    let u = url.replace(/^pathname:\/\//, '');
    if (u !== url) return u; // arquivo estático (ex.: /api/*.yaml)
    const [path, hash = ''] = u.split(/(?=#)/);
    let permalink = null;
    if (path.startsWith('/')) {
      const norm = (p) => p.replace(/\/+$/, '') || '/';
      for (const p of ctx.permalinks) if (norm(p) === norm(path)) permalink = p;
      if (!permalink) return u; // estático ou rota fora das abas (ex.: /api/)
    } else {
      const abs = resolve(dirname(baseFile), path);
      const cands = [abs, `${abs}.md`, `${abs}.mdx`, join(abs, 'index.md'), join(abs, 'index.mdx')];
      for (const c of cands) if (ctx.routesBySource.has(c)) { permalink = ctx.routesBySource.get(c); break; }
      if (!permalink) { errors.push(`${relative(ctx.siteDir, baseFile)}: link relativo sem página: ${url}`); return u; }
    }
    return mdUrlFor(permalink) + hash;
  }

  function inline(line, baseFile) {
    // Code spans ficam intactos; links [t](u "x") e <Dono>/<Badge>/<Icon> inline.
    return line.split(/(`+[^`]*`+)/).map((seg, k) => {
      if (k % 2) return seg;
      let s = seg.replace(/\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (_, u, t = '') => `](${rewriteUrl(u, baseFile)}${t})`);
      s = s.replace(/<Dono\b([^>]*)>([\s\S]*?)<\/Dono>/g, (_, a, inner) => (ctx.draft ? `[DONO ${parseAttrs(a).id ?? ''}] ${inner}`.replace(/ +\]/, ']') : ''));
      s = s.replace(/<Dono\b[^>]*\/>/g, '');
      s = s.replace(/<Badge\b([^>]*)\/>/g, (_, a) => (parseAttrs(a).normative ? '**Normativo**' : '**Informativo**'));
      s = s.replace(/<Icon\b[^>]*\/>/g, '');
      s = s.replace(/\s*\{#[\w-]+\}\s*$/, ''); // id explícito de cabeçalho (Docusaurus)
      return s;
    }).join('');
  }

  function component(name, attrs, inner, baseFile) {
    const href = (h) => (h ? rewriteUrl(String(h), baseFile) : null);
    switch (name) {
      case 'Cards': case 'AccordionGroup': case 'CodeGroup': case 'Tabs':
        return block(inner);
      case 'Card': {
        const head = attrs.href ? `**[${attrs.title}](${href(attrs.href)})**` : `**${attrs.title}**`;
        const body = trimBlank(inner);
        return block(quote(body.length ? [head, '', ...body] : [head]));
      }
      case 'Steps': {
        let n = 0;
        return block(inner.map((l) => l.replace(/^\u0000STEP/, () => `${++n}.`)));
      }
      case 'Step':
        return block([`\u0000STEP **${attrs.title ?? ''}**`.trimEnd(), '', ...indent(trimBlank(inner), '   ')]);
      case 'Accordion':
        return block([`**${attrs.title}**`, '', ...trimBlank(inner)]);
      case 'TabItem':
        return block([`**${attrs.label ?? attrs.value}**`, '', ...trimBlank(inner)]);
      case 'Button':
        return block([`[${trimBlank(inner).join(' ')}](${href(attrs.href)})`]);
      case 'Dono':
        return ctx.draft ? block([`[DONO ${attrs.id ?? ''}]`.replace(/ \]/, ']'), ...inner]) : [];
      case 'Badge':
        return block([attrs.normative ? '**Normativo**' : '**Informativo**']);
      case 'Icon':
        return [];
      // Fase 5: selos, galeria de logos e tokens (gerados de marca/, como na página).
      case 'Selos':
        return block(inner);
      case 'Selo':
        return [attrs.tipo === 'signatario' ? '- **⌁ Signatário do PABIP**' : `- **⌁ PABIP · Compatível** — \`${attrs.perfil}\``];
      case 'LogoGallery':
        return block(LOGOS.map((l) => `- [\`${l.file}\`](/marca/logo/${l.file}): ${l.label}`));
      case 'Paleta': {
        const t = marcaTokens(ctx.siteDir);
        return block(['| Token | Hex | Papel |', '| --- | --- | --- |', ...Object.entries(t.color).map(([k, v]) => `| \`${k}\` | \`${v}\` | ${COLOR_ROLES[k] === 'marca' ? 'Cor de marca' : 'Cor de apoio'} |`)]);
      }
      case 'EscalaTipografica': {
        const t = marcaTokens(ctx.siteDir);
        return block(['| Token | Tamanho | Line-height |', '| --- | --- | --- |', ...Object.entries(t.fontSize).reverse().map(([k, v]) => `| \`${k}\` | ${v} | ${t.lineHeight[k]} |`)]);
      }
      case 'ApiEmbed':
        return block([
          `- [${attrs.title ?? 'Swagger UI'} (abre em página própria)](/api/${attrs.html})`,
          `- [Baixar OpenAPI (.yaml)](/api/${attrs.yaml})`,
        ]);
      default:
        return null; // desconhecido: fica como está (o check-llms acusa resíduo JSX)
    }
  }

  function render(lines, baseFile) {
    const out = [];
    let fence = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const f = line.match(FENCE);
      if (fence || f) {
        if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; }
        out.push(line);
        continue;
      }
      // Admonition :::tipo[Título] … :::
      const adm = line.match(/^\s*:::(\w+)(?:\[(.*)\])?\s*(.*)$/);
      if (adm) {
        let j = i + 1, depth = 1;
        for (; j < lines.length; j++) {
          if (/^\s*:::\w/.test(lines[j])) depth++;
          else if (/^\s*:::\s*$/.test(lines[j]) && --depth === 0) break;
        }
        const inner = trimBlank(render(dedent(lines.slice(i + 1, j)), baseFile));
        const title = adm[2] || adm[3];
        const head = [`[!${ALERT[adm[1].toLowerCase()] ?? 'NOTE'}]`, ...(title ? [`**${title}**`] : [])];
        out.push(...block(quote([...head, '', ...inner])));
        i = j;
        continue;
      }
      // Componente auto-fechado: <Nome attrs />
      const self = line.match(/^\s*<([A-Z]\w*)((?:\s[^>]*)?)\/>\s*$/);
      if (self) {
        const [, name, a] = self;
        if (imports.has(name)) { out.push(...partial(name)); continue; }
        const r = component(name, parseAttrs(a), [], baseFile);
        if (r) { out.push(...r); continue; }
      }
      // Componente em uma linha: <Nome attrs>texto</Nome>
      const one = line.match(/^\s*<([A-Z]\w*)((?:\s[^>]*)?)>(.*)<\/\1>\s*$/);
      if (one) {
        const r = component(one[1], parseAttrs(one[2]), render([one[3]], baseFile), baseFile);
        if (r) { out.push(...r); continue; }
      }
      // Componente em bloco: <Nome attrs> … </Nome>
      const open = line.match(/^\s*<([A-Z]\w*)((?:\s[^>]*)?)>\s*$/);
      if (open) {
        const j = findClose(lines, i, open[1]);
        if (j > i) {
          const inner = render(dedent(lines.slice(i + 1, j)), baseFile);
          const r = component(open[1], parseAttrs(open[2]), inner, baseFile);
          if (r) { out.push(...r); i = j; continue; }
        }
      }
      out.push(inline(line, baseFile));
    }
    return out;
  }

  function partial(name) {
    const file = imports.get(name);
    if (!existsSync(file)) { errors.push(`${relative(ctx.siteDir, ctx.file)}: trecho importado ausente: ${relative(ctx.siteDir, file)}`); return []; }
    const raw = readFileSync(file, 'utf8').replace(/^<!--[\s\S]*?-->\s*\n/, ''); // marca "Não editar"
    return block([PARTIAL_BEGIN, '', ...render(raw.split('\n'), file), '', PARTIAL_END]);
  }

  return function convert(raw) {
    const {fm, body} = splitFrontMatter(raw);
    let text = body;
    // imports de partials (import X from '../_protocolo/x.md';) — fora de cercas
    const lines = [];
    let fence = null;
    for (const l of text.split('\n')) {
      const f = l.match(FENCE);
      if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; }
      const im = !fence && l.match(/^import\s+(\w+)\s+from\s+['"](.+)['"];?\s*$/);
      if (im) { imports.set(im[1], resolve(dirname(ctx.file), im[2])); continue; }
      lines.push(l);
    }
    // comentários HTML/MDX fora de cercas (inclui a marca "Gerado por… Não editar")
    text = stripComments(lines.join('\n'));
    let out = render(text.split('\n'), ctx.file).join('\n');
    out = out.replace(/\n{3,}/g, '\n\n').trim();
    return {fm, markdown: out};
  };
}

function stripComments(text) {
  const out = [];
  let fence = null, inComment = false;
  for (const l of text.split('\n')) {
    const f = l.match(FENCE);
    if (!inComment && (fence || f)) {
      if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; }
      out.push(l);
      continue;
    }
    let s = l;
    if (inComment) {
      const e = s.indexOf('-->');
      if (e < 0) continue;
      s = s.slice(e + 3);
      inComment = false;
    }
    s = s.replace(/<!--[\s\S]*?-->/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
    const st = s.indexOf('<!--');
    if (st >= 0) { s = s.slice(0, st); inComment = true; }
    if (s.trim() === '' && l.trim() !== '') continue;
    out.push(s);
  }
  return out.join('\n');
}

/** Documento .md gêmeo completo: front matter + linha de índice + H1 + corpo. */
export function twinDocument(page, markdown) {
  const fm = {
    title: page.title,
    ...(page.description ? {description: page.description} : {}),
    url: page.permalink,
    markdown: mdUrlFor(page.permalink),
    aba: TAB_LABEL[page.pluginId] ?? page.pluginId,
    ...(page.pluginId === 'spec' ? {versao: page.versionLabel} : {}),
    ...(page.normative !== null && page.normative !== undefined ? {natureza: page.normative ? 'Normativo' : 'Informativo'} : {}),
  };
  const h1 = /^# /m.test(markdown.split('\n').find((l) => l.trim()) ?? '') ? '' : `# ${page.title}\n\n`;
  return `---\n${yaml.dump(fm, {lineWidth: -1}).trim()}\n---\n\n${INDEX_LINE}\n\n${h1}${markdown}\n`;
}

export const TAB_LABEL = {default: 'Documentação', spec: 'Especificação', adotantes: 'Adotantes', comunidade: 'Comunidade'};
export const TAB_ORDER = ['default', 'spec', 'adotantes', 'comunidade'];

/**
 * Páginas do /llms-full.txt (Fase 5): Especificação na versão atual (isLast) +
 * Documentação + Comunidade. A Comunidade entra porque a página "Governança aberta"
 * traz o trecho literal do Preâmbulo: sem ela o llms-full não teria o PROTOCOLO.md
 * inteiro (contagem normativa e cobertura do Preâmbulo). Adotantes fica fora
 * (lista e processo dependem do dono; nada de norma).
 */
export const inLlmsFull = (p) => (p.pluginId === 'spec' && p.isLast) || p.pluginId === 'default' || p.pluginId === 'comunidade';

/** Linhas fora de cercas de código (para checks de resíduo/normativo). */
export function proseLines(text) {
  const out = [];
  let fence = null;
  text.split('\n').forEach((l, i) => {
    const f = l.match(FENCE);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
    if (!fence) out.push([l, i + 1]);
  });
  return out;
}

/** Resíduos JSX/MDX proibidos num .md gêmeo. */
export function residues(text) {
  const found = [];
  for (const [l, n] of proseLines(text)) {
    const prose = l.replace(/`[^`]*`/g, '');
    const checks = [
      [/<\/?[A-Z][A-Za-z]*(\s|>|\/|$)/, 'tag JSX'],
      [/^\s*(import|export)\s/, 'import/export MDX'],
      [/^\s*:::/, 'admonition Docusaurus'],
      [/\{#[\w-]+\}/, 'id de cabeçalho {#…}'],
      [/\{\/\*|className=|\u0000STEP/, 'expressão MDX'],
    ];
    for (const [re, what] of checks) if (re.test(prose)) found.push(`L${n}: ${what}: ${l.trim().slice(0, 80)}`);
  }
  return found;
}

/** Separa o texto dos trechos literais (partials) do restante. */
export function splitPartials(text) {
  const parts = {literal: [], rest: []};
  let inP = false;
  for (const l of text.split('\n')) {
    if (l === PARTIAL_BEGIN) { inP = true; continue; }
    if (l === PARTIAL_END) { inP = false; continue; }
    (inP ? parts.literal : parts.rest).push(l);
  }
  return {literal: parts.literal.join('\n'), rest: parts.rest.join('\n')};
}

export {countNormative};
