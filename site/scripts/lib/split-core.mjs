// Núcleo puro do split (sem E/S de escrita): PROTOCOLO.md + page-map.yaml →
// Map<out, conteúdo>. Usado por split-protocolo.mjs (que grava de forma
// atômica) e por check-idempotent.mjs (que gera 2× e compara hashes).
// Regras: docs-plano/03-plano-implementacao-site.md §2.3.
import {readFileSync} from 'node:fs';
import {posix} from 'node:path';
import {indexHeadings, sectionNumber, specPages} from './page-map.mjs';
import {errorsMarkdown} from './derive-errors.mjs';
import {openapiConfig, openapiMarkdown} from './openapi.mjs';

export const GENERATED_MARK = '<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->';
export const anchorOf = (n) => `sec-${n.replace(/\./g, '-')}`;

export function readSourceLines(path) {
  const lines = readFileSync(path, 'utf8').replace(/\r\n/g, '\n').split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}

/** Aplica fn só fora de code spans (`…`). */
export function outsideCode(line, fn) {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) => (i % 2 ? part : fn(part)))
    .join('');
}

/** Corta `---` e linhas em branco do fim de um trecho (moldura). */
export function trimFrame(chunk) {
  const c = chunk.slice();
  while (c.length && /^(\s*|---)$/.test(c.at(-1))) c.pop();
  return c;
}

/**
 * Gera as páginas da spec em memória.
 * @returns {{files: Map<string,string>, errors: string[], heads: object[], ownerOf: Map}}
 */
export function generateSpec(manifest, lines = readSourceLines(manifest.sourcePath)) {
  const heads = indexHeadings(lines);
  const errors = [];
  const byText = new Map();
  for (const h of heads) {
    if (byText.has(h.text)) errors.push(`Cabeçalho duplicado no PROTOCOLO.md: "${h.text}"`);
    else byText.set(h.text, h);
  }
  const pages = specPages(manifest);

  const ownerOf = new Map();
  for (const page of pages) {
    for (const text of page.sections ?? []) {
      if (!byText.has(text)) {
        errors.push(`[${page.id}] seção inexistente no PROTOCOLO.md: "${text}"`);
        continue;
      }
      const n = sectionNumber(text);
      if (n) ownerOf.set(n, page);
    }
  }
  if (errors.length) return {files: new Map(), errors, heads, ownerOf};

  function linkSections(text, page) {
    return text.replace(/§(\d+(?:\.\d+)?)(?!\d)/g, (all, n) => {
      const owner = ownerOf.get(n);
      if (!owner) {
        errors.push(`[${page.id}] ${all} sem página dona no manifesto`);
        return all;
      }
      if (owner === page) return `[${all}](#${anchorOf(n)})`;
      const rel = posix.relative(posix.dirname(page.out), owner.out);
      return `[${all}](${rel.startsWith('.') ? rel : `./${rel}`}#${anchorOf(n)})`;
    });
  }

  function transformSection(h, page) {
    const chunk = trimFrame(lines.slice(h.line, h.end));
    const out = [];
    const level = Math.max(2, h.level - 1);
    const n = sectionNumber(h.text);
    out.push(`${'#'.repeat(level)} ${h.text}${n ? ` {#${anchorOf(n)}}` : ''}`);
    let fence = null;
    for (let i = 1; i < chunk.length; i++) {
      const line = chunk[i];
      const f = line.match(/^\s*(`{3,}|~{3,})/);
      if (f) {
        if (!fence) fence = f[1][0];
        else if (f[1][0] === fence) fence = null;
        out.push(line);
        continue;
      }
      if (fence) {
        out.push(line);
        continue;
      }
      if (/^> \*\*(Nota\.|Por que)/.test(line)) {
        out.push(':::note', '');
        while (i < chunk.length && chunk[i].startsWith('>')) {
          out.push(outsideCode(chunk[i].replace(/^> ?/, ''), (t) => linkSections(t, page)));
          i++;
        }
        i--;
        out.push('', ':::');
        continue;
      }
      out.push(outsideCode(line, (t) => linkSections(t, page)));
    }
    return out.join('\n');
  }

  // 3.2: páginas derivadas (catálogo de erros, OpenAPI) têm corpo gerado.
  const titles = new Map(heads.filter((h) => sectionNumber(h.text)).map((h) => [sectionNumber(h.text), h.text.replace(/`/g, '')]));
  const linkFrom = (page) => (n) => {
    const owner = ownerOf.get(n);
    if (!owner) { errors.push(`[${page.id}] seção ${n} sem página dona`); return '#'; }
    const rel = posix.relative(posix.dirname(page.out), owner.out);
    return `${rel.startsWith('.') ? rel : `./${rel}`}#${anchorOf(n)}`;
  };
  const derivedBody = (page) => {
    try {
      if (page.derived === 'derive-errors') return errorsMarkdown(lines, linkFrom(page));
      if (page.derived === 'openapi') return openapiMarkdown(openapiConfig(manifest), linkFrom(page), titles);
    } catch (e) {
      errors.push(`[${page.id}] ${e.message}`);
    }
    return null;
  };

  const fm = (k, v) => `${k}: ${JSON.stringify(v)}`;
  const plain = (s) => s.replace(/`/g, '');
  const files = new Map();
  for (const page of pages) {
    const merge = page.merge_title === true;
    if (merge) {
      // Só quando o H1 repetiria o cabeçalho: 1 seção, sem corpo extra, sem subseções,
      // título = texto do cabeçalho sem o número e nível 2 no split normal.
      const h = byText.get(page.sections?.[0]);
      const next = h && heads[heads.indexOf(h) + 1];
      const bare = h && h.text.replace(/^\d+(?:\.\d+)*\.?\s+/, '');
      if (!h || page.sections.length !== 1 || page.derived || page.body || (next && next.level > h.level)
        || Math.max(2, h.level - 1) !== 2 || plain(bare) !== plain(page.title)) {
        errors.push(`[${page.id}] merge_title exige 1 seção sem subseções, sem body/derived, cujo texto (sem o número) seja igual ao title`);
        continue;
      }
    }
    const parts = (page.sections ?? []).map((t) => transformSection(byText.get(t), page));
    const front = [
      '---',
      fm('title', plain(page.title)),
      fm('sidebar_label', page.sidebar_label),
      fm('pagination_label', page.sidebar_label),
      fm('description', page.description),
      // 2.3: badge Normativo/Informativo (DocItem/Content) lê este campo do manifesto.
      ...(typeof page.normative === 'boolean' ? [fm('normative', page.normative)] : []),
      // Fase 6: `merge_title` — sem H1 visível repetindo o cabeçalho da única seção
      // (o H1 vira sr-only no DocItem/Content; a âncora {#sec-x-y} fica no H2).
      ...(merge ? [fm('hide_title', true), fm('merge_title', true)] : []),
      '---',
      '',
      GENERATED_MARK,
      '',
      ...(merge ? [] : [`# ${page.title}`, '']),
    ].join('\n');
    const derived = page.derived ? derivedBody(page) : null;
    const body = [...parts, ...(derived ? [derived] : []), ...(page.body ? [page.body.trimEnd()] : [])].join('\n\n');
    if (files.has(page.out)) errors.push(`[${page.id}] out duplicado: ${page.out}`);
    files.set(page.out, `${front}\n${body}\n`);
  }
  return {files, errors, heads, ownerOf};
}

/** Corpo de uma página gerada (depois do H1 `# título` e da linha em branco). */
export function generatedBody(content, page) {
  const i = content.indexOf(GENERATED_MARK);
  if (i < 0) return null;
  const rest = content.slice(i + GENERATED_MARK.length);
  // Fase 6: página `merge_title` — sem `# título`; o corpo começa no cabeçalho da seção.
  if (page.merge_title === true) return rest.startsWith('\n\n## ') ? rest.slice(2) : null;
  const h1 = `\n\n# ${page.title}\n\n`;
  if (!rest.startsWith(h1)) return null;
  return rest.slice(h1.length);
}

// ---------------------------------------------------------------------------
// Trechos do Preâmbulo usados por páginas editoriais (subetapa 3.1).
// Cada seção registrada em `editorial` do manifesto vira um partial literal em
// content/<tab>/_protocolo/<slug>.md (pasta com "_": não gera rota). A página
// editorial escreve o cabeçalho `## <texto da fonte>` e logo abaixo importa e
// renderiza o partial; check-coverage prova a cobertura lendo os partials do
// disco e o cabeçalho da página (não a fonte).
export const PARTIAL_MARK = '<!-- Trecho literal de PROTOCOLO.md gerado por site/scripts/split-protocolo.mjs. Não editar. -->';
export const PARTIAL_DIR = '_protocolo';

export function slugify(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Caminho do partial (relativo a content/) de uma seção editorial. */
export function partialPath(entry, sectionText) {
  return `${entry.tab}/${PARTIAL_DIR}/${slugify(sectionText)}.md`;
}

/**
 * Gera os partials literais das seções `editorial` (sem transformação: o
 * Preâmbulo não tem § nem notas). Conteúdo = marca + corpo da seção sem o
 * cabeçalho (trimFrame aplicado), exatamente como na fonte.
 * @returns {{files: Map<string,string>, errors: string[]}}
 */
export function generatePartials(manifest, lines = readSourceLines(manifest.sourcePath)) {
  const heads = indexHeadings(lines);
  const byText = new Map(heads.map((h) => [h.text, h]));
  const files = new Map();
  const errors = [];
  for (const e of manifest.editorial ?? []) {
    if (!e.tab) errors.push(`[${e.id}] editorial sem tab`);
    for (const t of e.sections ?? []) {
      const h = byText.get(t);
      if (!h) { errors.push(`[${e.id}] seção inexistente no PROTOCOLO.md: "${t}"`); continue; }
      const chunk = trimFrame(lines.slice(h.line, h.end));
      const p = partialPath(e, t);
      if (files.has(p)) errors.push(`[${e.id}] partial duplicado: ${p}`);
      files.set(p, `${PARTIAL_MARK}\n${chunk.slice(1).join('\n')}\n`);
    }
  }
  return {files, errors};
}

/** Corpo (linhas após o cabeçalho) de um partial lido do disco, ou null. */
export function partialBody(content) {
  if (content == null || !content.startsWith(`${PARTIAL_MARK}\n`)) return null;
  const lines = content.slice(PARTIAL_MARK.length + 1).split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}
