// check-normative (doc 03 §2.4): contagem por forma do vocabulário normativo
// (borda de palavra Unicode; plurais e NUNCA DEVE, achado A-07) no PROTOCOLO.md
// == soma nas páginas geradas da spec + trechos editoriais registrados.
// E: nenhuma forma normativa em páginas editoriais (content/) fora de linhas
// que remetem à norma por link `§x.y` / `/especificacao/` (exceção permitida).
// Os `.md` gêmeos (Fase 3) ainda não existem; quando existirem, somar aqui.
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {SITE_DIR, indexHeadings, loadManifest, specPages} from './lib/page-map.mjs';
import {PARTIAL_DIR, generatedBody, partialBody, partialPath, readSourceLines, trimFrame} from './lib/split-core.mjs';
import {DEFINED_FORMS, addCounts, countNormative, fmtCounts} from './lib/normative.mjs';
import {readGenerated, reporter, versionTag} from './lib/check-util.mjs';

const r = reporter(`check-normative${versionTag()}`);
const manifest = loadManifest();
const src = readSourceLines(manifest.sourcePath);
const source = countNormative(src.join('\n'));

let total = countNormative('');
for (const p of specPages(manifest)) {
  const c = readGenerated(p.out);
  const body = c && generatedBody(c, p);
  if (body == null) { r.error(`página gerada ausente/irreconhecível: ${p.out}`); continue; }
  total = addCounts(total, countNormative(body));
}
const heads = indexHeadings(src);
const byText = new Map(heads.map((h) => [h.text, h]));
for (const e of manifest.editorial ?? []) {
  for (const t of e.sections ?? []) {
    const h = byText.get(t);
    if (!h) continue;
    // 3.1: entrada publicada conta o partial em disco (o que o site mostra).
    let text = trimFrame(src.slice(h.line, h.end)).join('\n');
    if (e.status === 'publicado' && !manifest.snapshot) {
      const f = join(SITE_DIR, 'content', partialPath(e, t));
      const body = partialBody(existsSync(f) ? readFileSync(f, 'utf8') : null);
      if (!body) { r.error(`partial ausente: content/${partialPath(e, t)}`); continue; }
      text = [h.text, ...body].join('\n');
    }
    const c = countNormative(text);
    if (Object.values(c).some(Boolean)) r.warn(`trecho editorial "${t}" (${e.id}) contém vocabulário normativo: ${fmtCounts(c)} — conferir antes de reescrever em content/`);
    total = addCounts(total, c);
  }
}
for (const k of Object.keys(source))
  if (source[k] !== total[k]) r.error(`forma "${k}": fonte ${source[k]} ≠ páginas ${total[k]}`);

// Avisos A-07: formas usadas mas não definidas em §1.1.
const undefinedUsed = Object.entries(source).filter(([k, v]) => v && !DEFINED_FORMS.includes(k));
if (undefinedUsed.length) r.warn(`A-07: formas usadas mas não definidas em §1.1: ${undefinedUsed.map(([k, v]) => `${k} ${v}`).join(', ')}`);
const nunca = src.flatMap((l, i) => (/(?<![\p{L}])NUNCA(?! DEVE)(?![\p{L}])/u.test(l) ? [`L${i + 1}`] : []));
if (nunca.length) r.warn(`A-07: "NUNCA" solto (fora de NUNCA DEVE) em ${nunca.join(', ')}`);

// Páginas editoriais: content/**.md(x)
const CONTENT = join(SITE_DIR, 'content');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
let files = 0;
// partials _protocolo/ são trecho da fonte (contados acima), não texto editorial.
// Fase 6: no snapshot só a spec é versionada; as páginas editoriais são conferidas no modo Rascunho.
for (const f of (manifest.snapshot ? [] : walk(CONTENT)).filter((f) => /\.mdx?$/.test(f) && !f.includes(`/${PARTIAL_DIR}/`))) {
  files++;
  let fence = null;
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    const fm = line.match(/^\s*(`{3,}|~{3,})/);
    if (fm) { if (!fence) fence = fm[1][0]; else if (fm[1][0] === fence) fence = null; return; }
    if (fence) return;
    const prose = line.replace(/`[^`]*`/g, '');
    const c = countNormative(prose);
    if (!Object.values(c).some(Boolean)) return;
    // exceção só vale se o link apontar para a Especificação (rota /especificacao/ ou âncora #sec-…)
    const cites = /\[[^\]]*\]\([^)]*(?:\/especificacao\/|#sec-\d)[^)]*\)/.test(line);
    if (!cites) r.error(`${relative(SITE_DIR, f)}:${i + 1}: afirmação normativa em página editorial sem link § para a norma (${fmtCounts(c)})`);
  });
}

r.finish(`fonte = páginas (${fmtCounts(source)}); ${files} página(s) editorial(is) sem afirmação normativa nova`);
