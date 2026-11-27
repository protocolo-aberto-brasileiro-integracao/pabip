// check-llms (Fase 4; doc 03 §3 e §6, critérios da Fase 4). Roda no postbuild,
// depois do build-llms. Uso: node scripts/check-llms.mjs [--build build] [--manifest …]
//  1. toda página HTML de conteúdo tem .md gêmeo e vice-versa (compara as listas;
//     exclusões explícitas: 404, /qa/, /api/, páginas de redirect);
//  2. /llms.txt lista 100% das páginas publicadas (e só elas);
//  3. contagem normativa de /llms-full.txt == PROTOCOLO.md, forma a forma;
//  4. check-normative sobre os .md gêmeos: spec + trechos literais == fonte, e
//     nenhuma forma normativa no texto editorial fora de linha com link § (pendência da 1.3);
//  5. nenhum resíduo JSX/MDX nos .md (<Card, import, :::, {#id}…) e nenhum [DONO em release;
//  6. cada .md começa com front matter e a linha de índice (/llms.txt).
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {SITE_DIR, SNAPSHOT_FONTE, indexHeadings, loadManifest, snapshotDir} from './lib/page-map.mjs';
import {readSourceLines, trimFrame} from './lib/split-core.mjs';
import {addCounts, countNormative, fmtCounts} from './lib/normative.mjs';
import {reporter} from './lib/check-util.mjs';
import {INDEX_LINE, MANIFEST_FILE, inLlmsFull, mdUrlFor, proseLines, residues, splitPartials} from './lib/llms.mjs';

const r = reporter('check-llms');
const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : d;
};
const BUILD = join(SITE_DIR, arg('--build', 'build'));
const MANIFEST = join(SITE_DIR, arg('--manifest', MANIFEST_FILE));
if (!existsSync(BUILD) || !existsSync(MANIFEST)) {
  r.error(`build ou manifesto ausente (${relative(SITE_DIR, BUILD)}, ${relative(SITE_DIR, MANIFEST)}) — rode \`npm run build\``);
  r.finish('');
}
const {pages, draft: manifestDraft} = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const draft = process.env.PABIP_DRAFT === '1' || manifestDraft;

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(BUILD).map((f) => `/${relative(BUILD, f)}`);

// 1. HTML × .md
const EXCLUDE = [
  [/^\/404\.html$/, '404'],
  [/^\/qa\//, 'fixture de QA'],
  [/^\/api\//, 'Swagger UI autocontido (3.2)'],
  [/^\/index\.html$/, 'raiz: só redireciona para /docs/introducao'],
  [/^\/search(?:\/index)?\.html$/, 'página de resultados da busca local (Fase 5), sem conteúdo próprio'],
  [/^\/especificacao\/[^/]+\/imprimir(?:\/index)?\.html$/, 'versão para impressão (Fase 6): junta as páginas da spec, que já têm .md'],
];
const htmlRoutes = [];
for (const f of files.filter((f) => f.endsWith('.html'))) {
  if (EXCLUDE.some(([re]) => re.test(f))) continue;
  const html = readFileSync(join(BUILD, f), 'utf8');
  if (/http-equiv="refresh"/i.test(html) && !/<article/.test(html)) continue; // client-redirects
  htmlRoutes.push(f.replace(/index\.html$/, '').replace(/\.html$/, ''));
}
const mdFiles = new Set(files.filter((f) => f.endsWith('.md')));
const expectedMd = new Map(htmlRoutes.map((route) => [mdUrlFor(route), route]));
for (const [md, route] of expectedMd) if (!mdFiles.has(md)) r.error(`página HTML sem .md gêmeo: ${route} (esperado ${md})`);
for (const md of mdFiles) if (!expectedMd.has(md)) r.error(`.md sem página HTML correspondente: ${md}`);
for (const p of pages) if (!mdFiles.has(mdUrlFor(p.permalink))) r.error(`página do manifesto sem .md: ${p.permalink}`);

// 2. llms.txt
const llmsPath = join(BUILD, 'llms.txt');
const llms = existsSync(llmsPath) ? readFileSync(llmsPath, 'utf8') : (r.error('/llms.txt ausente'), '');
if (llms && !/^# \S/.test(llms)) r.error('/llms.txt sem título (# …) na 1ª linha');
const listed = new Set([...llms.matchAll(/\]\((\/[^)\s]+\.md)\)/g)].map((m) => m[1]));
for (const md of mdFiles) if (!listed.has(md)) r.error(`/llms.txt não lista ${md}`);
for (const md of listed) if (!mdFiles.has(md)) r.error(`/llms.txt lista página inexistente: ${md}`);
for (const p of pages) if (p.description && !llms.includes(`(${mdUrlFor(p.permalink)}): ${p.description}`)) r.error(`/llms.txt sem a description de ${p.permalink}`);

// 3. llms-full.txt
// Fase 6: o llms-full traz a versão Atual (isLast). Se ela é um snapshot, a contagem
// é conferida contra a fonte congelada do snapshot (_fonte/PROTOCOLO.md).
const currentSourcePath = loadManifest().sourcePath; // Rascunho (PROTOCOLO.md vivo)
const lastSpec = pages.find((p) => p.pluginId === 'spec' && p.isLast);
if (lastSpec && lastSpec.version !== 'current') process.env.PABIP_SPEC_VERSION = lastSpec.version;
const manifest = loadManifest();
const src = readSourceLines(manifest.sourcePath);
const source = countNormative(src.join('\n'));
const fullPath = join(BUILD, 'llms-full.txt');
if (!existsSync(fullPath)) r.error('/llms-full.txt ausente');
else {
  const full = countNormative(readFileSync(fullPath, 'utf8'));
  for (const k of Object.keys(source)) if (source[k] !== full[k]) r.error(`llms-full.txt: forma "${k}": fonte ${source[k]} ≠ llms-full ${full[k]}`);
}

// 4. normativo nos .md gêmeos
let total = countNormative('');
let editorial = 0;
// Fase 6: cada versão da spec (Rascunho e snapshots) é conferida contra a SUA fonte.
const specTotals = new Map(); // versão → contagem nos .md da spec
let editorialTotal = countNormative('');
for (const p of pages) {
  const md = mdUrlFor(p.permalink);
  if (!mdFiles.has(md)) continue;
  // corpo sem o front matter (a description pode citar o vocabulário, ex.: §1.1)
  const text = readFileSync(join(BUILD, md), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
  if (p.pluginId === 'spec') {
    if (p.isLast) total = addCounts(total, countNormative(text));
    specTotals.set(p.version, addCounts(specTotals.get(p.version) ?? countNormative(''), countNormative(text)));
    continue;
  }
  editorial++;
  const {literal, rest} = splitPartials(text);
  total = addCounts(total, countNormative(literal));
  editorialTotal = addCounts(editorialTotal, countNormative(literal));
  for (const [line, n] of proseLines(rest)) {
    const c = countNormative(line.replace(/`[^`]*`/g, ''));
    if (!Object.values(c).some(Boolean)) continue;
    if (!/\[[^\]]*\]\([^)]*(?:\/especificacao\/|#sec-\d)[^)]*\)/.test(line)) r.error(`${md}:${n}: afirmação normativa em .md editorial sem link § para a norma (${fmtCounts(c)})`);
  }
}
// Trechos editoriais ainda não publicados (status ≠ publicado) contam pela fonte, como no check-normative.
const byText = new Map(indexHeadings(src).map((h) => [h.text, h]));
for (const e of manifest.editorial ?? []) {
  if (e.status === 'publicado') continue;
  for (const t of e.sections ?? []) {
    const h = byText.get(t);
    if (h) total = addCounts(total, countNormative(trimFrame(src.slice(h.line, h.end)).join('\n')));
  }
}
for (const k of Object.keys(source)) if (source[k] !== total[k]) r.error(`.md gêmeos: forma "${k}": fonte ${source[k]} ≠ .md ${total[k]}`);
for (const [v, counts] of specTotals) {
  const srcV = countNormative(readSourceLines(v === 'current' ? currentSourcePath : join(snapshotDir(v), SNAPSHOT_FONTE, 'PROTOCOLO.md')).join('\n'));
  const got = addCounts(counts, editorialTotal);
  for (const k of Object.keys(srcV)) if (srcV[k] !== got[k]) r.error(`.md gêmeos (${v === 'current' ? 'Rascunho' : v}): forma "${k}": fonte ${srcV[k]} ≠ .md ${got[k]}`);
}

// 5 e 6. resíduos, placeholders, cabeçalho
for (const md of mdFiles) {
  const text = readFileSync(join(BUILD, md), 'utf8');
  if (!/^---\n(?:[\s\S]*?\n)?title: /.test(text) || !text.includes(`\n---\n\n${INDEX_LINE}\n`)) r.error(`${md}: sem front matter ou sem a linha de índice (/llms.txt) logo depois`);
  for (const x of residues(text)) r.error(`${md}: resíduo JSX/MDX — ${x}`);
  if (!draft && /\[DONO/.test(text)) r.error(`${md}: placeholder [DONO] em build de release`);
}

// 7. (revisão) links internos absolutos dos .md e dos llms*.txt resolvem para um arquivo do build.
const fileSet = new Set(files);
for (const f of [...mdFiles, '/llms.txt', '/llms-full.txt']) {
  if (!fileSet.has(f)) continue;
  const body = readFileSync(join(BUILD, f), 'utf8').replace(/^```[\s\S]*?^```/gm, '');
  for (const [, u] of body.matchAll(/\]\((\/[^)#\s]*)/g)) {
    const path = decodeURI(u);
    if (path.startsWith('/api/')) continue; // Swagger UI e .yaml: conferidos por check-openapi --published
    // trailingSlash: false gera <rota>.html; a forma <rota>/index.html fica aceita para a raiz das abas.
    if (!fileSet.has(path) && !fileSet.has(`${path}.html`) && !fileSet.has(`${path.replace(/\/$/, '')}/index.html`)) r.error(`${f}: link interno sem destino no build: ${u}`);
  }
}

// 8. (revisão) llms-full.txt contém o corpo integral de cada .md da Especificação atual, da Documentação e (Fase 5) da Comunidade.
if (existsSync(fullPath)) {
  const fullText = readFileSync(fullPath, 'utf8');
  for (const p of pages.filter(inLlmsFull)) {
    const md = mdUrlFor(p.permalink);
    if (!mdFiles.has(md)) continue;
    const body = readFileSync(join(BUILD, md), 'utf8').replace(/^---\n[\s\S]*?\n---\n\n/, '').replace(`${INDEX_LINE}\n\n`, '').trim();
    if (!fullText.includes(body)) r.error(`llms-full.txt não contém o corpo integral de ${md}`);
  }
}

// 9. (Fase 5) cobertura do Preâmbulo: o corpo de cada trecho editorial do PROTOCOLO.md
//    (page-map.yaml `editorial`, inclusive "Governança aberta") está no llms-full, lido da FONTE.
if (existsSync(fullPath)) {
  const fullText = readFileSync(fullPath, 'utf8');
  for (const e of manifest.editorial ?? []) for (const t of e.sections ?? []) {
    const h = byText.get(t);
    if (!h) continue;
    const body = trimFrame(src.slice(h.line + 1, h.end)).join('\n').trim();
    if (body && !fullText.includes(body)) r.error(`llms-full.txt não contém o trecho "${t}" do PROTOCOLO.md (${e.id})`);
  }
}

r.finish(`${htmlRoutes.length} páginas HTML = ${mdFiles.size} .md; llms.txt lista ${listed.size}; llms-full e .md com contagem normativa = fonte (${fmtCounts(source)}); ${editorial} .md editoriais sem norma nova; 0 resíduo JSX/MDX`);
