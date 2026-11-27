// check-anchors (doc 03 §2.4): todo `§x.y` da fonte com página dona; todo
// cabeçalho numerado com âncora {#sec-x-y} correta; âncoras sem duplicata;
// todo link `#sec-…` gerado aponta para página/âncora existentes e para a
// página DONA daquela seção.
import {posix} from 'node:path';
import {indexHeadings, loadManifest, sectionNumber, specPages} from './lib/page-map.mjs';
import {anchorOf, readSourceLines} from './lib/split-core.mjs';
import {readGenerated, reporter, versionTag} from './lib/check-util.mjs';

const r = reporter(`check-anchors${versionTag()}`);
const manifest = loadManifest();
const src = readSourceLines(manifest.sourcePath);
const pages = specPages(manifest);
const byText = new Map(indexHeadings(src).map((h) => [h.text, h]));

const owner = new Map(); // número → page
for (const p of pages) for (const t of p.sections ?? []) {
  const n = sectionNumber(t);
  if (n) owner.set(n, p);
}
// `§` na fonte (fora de blocos de código)
let fence = null;
let refs = 0;
src.forEach((line, i) => {
  const f = line.match(/^\s*(`{3,}|~{3,})/);
  if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
  if (fence) return;
  for (const m of line.matchAll(/§(\d+(?:\.\d+)?)(?!\d)/g)) {
    refs++;
    if (!owner.has(m[1])) r.error(`L${i + 1}: §${m[1]} sem página dona no manifesto`);
  }
});

// âncoras declaradas
const anchors = new Map(); // out → Set
const global = new Map(); // id → out
const contents = new Map();
for (const p of pages) {
  const c = readGenerated(p.out);
  if (c == null) { r.error(`página ausente: ${p.out}`); continue; }
  contents.set(p.out, c);
  const set = new Set();
  for (const m of c.matchAll(/^#{1,6} .*\{#([^}]+)\}\s*$/gm)) {
    const id = m[1];
    if (set.has(id) || global.has(id)) r.error(`âncora duplicada {#${id}} em ${p.out}${global.has(id) ? ` (também em ${global.get(id)})` : ''}`);
    set.add(id);
    global.set(id, p.out);
  }
  anchors.set(p.out, set);
  for (const t of p.sections ?? []) {
    const n = sectionNumber(t);
    if (n && !set.has(anchorOf(n))) r.error(`${p.out}: cabeçalho "${t}" sem âncora {#${anchorOf(n)}}`);
  }
}
for (const [id, out] of global) {
  const n = id.replace(/^sec-/, '').replace(/-/g, '.');
  if (!id.startsWith('sec-') || !owner.has(n) || owner.get(n).out !== out) r.error(`âncora {#${id}} em ${out} não corresponde a seção dona`);
}
// links gerados
let links = 0;
for (const [out, c] of contents) {
  for (const m of c.matchAll(/\[§([\d.]+)\]\(([^)#\s]*)#([^)\s]+)\)/g)) {
    links++;
    const target = m[2] ? posix.normalize(posix.join(posix.dirname(out), m[2])) : out;
    if (!anchors.has(target)) { r.error(`${out}: link ${m[0]} para página inexistente (${target})`); continue; }
    if (!anchors.get(target).has(m[3])) r.error(`${out}: link ${m[0]} para âncora inexistente #${m[3]}`);
    const own = owner.get(m[1]);
    if (!own || own.out !== target || anchorOf(m[1]) !== m[3]) r.error(`${out}: link ${m[0]} não aponta para a página dona de §${m[1]}`);
  }
}
// 3.2: links de seção das páginas derivadas (catálogo de erros, OpenAPI), cujo
// texto não é "§x.y": também precisam apontar para a página dona e âncora.
let derivedLinks = 0;
for (const p of pages.filter((q) => q.derived)) {
  const c = contents.get(p.out);
  if (!c) continue;
  for (const m of c.matchAll(/\]\(([^)#\s]+\.md)#(sec-[\d-]+)\)/g)) {
    derivedLinks++;
    const target = posix.normalize(posix.join(posix.dirname(p.out), m[1]));
    const n = m[2].slice(4).replace(/-/g, '.');
    if (!anchors.get(target)?.has(m[2])) r.error(`${p.out}: link ${m[0]} para âncora inexistente`);
    else if (owner.get(n)?.out !== target) r.error(`${p.out}: link ${m[0]} não aponta para a página dona de §${n}`);
  }
}
if (links !== refs) r.error(`${refs} § na fonte, mas ${links} links § nas páginas geradas`);

r.finish(`${refs} § com dono, ${global.size} âncoras únicas, ${links} links resolvidos, ${derivedLinks} link(s) de seção em páginas derivadas`);
