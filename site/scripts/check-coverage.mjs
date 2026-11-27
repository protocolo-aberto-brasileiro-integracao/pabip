// check-coverage + check-order (doc 03 §2.4, itens 1-3 e check-order).
// (1) cada cabeçalho do PROTOCOLO.md em exatamente um lugar do manifesto
//     (pages | editorial | containers); (2) RECONSTRUÇÃO sem perda: desfaz as
//     transformações permitidas nas páginas geradas, junta os trechos de
//     Docs/Comunidade (editorial) e contêineres registrados, ordena pela
//     posição original e exige igualdade byte a byte com o PROTOCOLO.md,
//     admitindo só a moldura (`---`/linhas em branco) entre seções;
// (3) toda página `spec/` do manifesto existe em .generated/ (e nenhuma órfã).
// Ordem: as seções de cada página devem estar em ordem crescente na fonte.
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {loadManifest, specPages} from './lib/page-map.mjs';
import {PARTIAL_DIR, generatedBody, partialBody, partialPath, readSourceLines, trimFrame} from './lib/split-core.mjs';
import {SITE_DIR, indexHeadings} from './lib/page-map.mjs';
import {readGenerated, reporter, specOutDir, versionTag} from './lib/check-util.mjs';
import {generatePartials} from './lib/split-core.mjs';

const r = reporter(`check-coverage${versionTag()}`);
const manifest = loadManifest();
const src = readSourceLines(manifest.sourcePath);
const heads = indexHeadings(src);
const byText = new Map(heads.map((h) => [h.text, h]));

// ---- (1) cobertura 1:1 ----
const place = new Map(); // texto → [onde]
const add = (t, where) => place.set(t, [...(place.get(t) ?? []), where]);
for (const p of manifest.pages) for (const t of p.sections ?? []) add(t, `pages:${p.id}`);
for (const e of manifest.editorial ?? []) for (const t of e.sections ?? []) add(t, `editorial:${e.id}`);
for (const t of manifest.containers ?? []) add(t, 'containers');

const seen = new Set();
for (const h of heads) {
  if (seen.has(h.text)) r.error(`cabeçalho duplicado na fonte: "${h.text}" (L${h.line + 1})`);
  seen.add(h.text);
  const w = place.get(h.text) ?? [];
  if (w.length === 0) r.error(`cabeçalho sem página: "${h.text}" (L${h.line + 1})`);
  if (w.length > 1) r.error(`cabeçalho em mais de um lugar: "${h.text}" → ${w.join(', ')}`);
}
for (const t of place.keys()) if (!byText.has(t)) r.error(`manifesto cita cabeçalho inexistente: "${t}"`);

// ---- ordem dentro de cada página ----
for (const p of [...manifest.pages, ...(manifest.editorial ?? [])]) {
  const pos = (p.sections ?? []).map((t) => byText.get(t)?.line ?? -1);
  for (let i = 1; i < pos.length; i++)
    if (pos[i] <= pos[i - 1]) r.error(`[${p.id}] seções fora da ordem original: "${p.sections[i]}" vem antes de "${p.sections[i - 1]}" na fonte`);
}

// ---- (3) páginas existem; nenhuma órfã ----
const pages = specPages(manifest);
const expected = new Set(pages.map((p) => p.out));
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
let onDisk = [];
try {
  // Fase 6: no snapshot, _fonte/ (cópia da fonte e do manifesto) não é página.
  onDisk = walk(specOutDir()).map((f) => `spec/${relative(specOutDir(), f).split('\\').join('/')}`).filter((f) => !f.startsWith('spec/_'));
} catch {
  r.error('.generated/spec inexistente (rode npm run split)');
}
for (const out of expected) if (!onDisk.includes(out)) r.error(`página do manifesto não gerada: ${out}`);
for (const f of onDisk) if (!expected.has(f)) r.error(`arquivo órfão em .generated (fora do manifesto): ${f}`);
for (const e of manifest.editorial ?? []) if (!e.out) r.error(`[${e.id}] página editorial sem out`);

// ---- (2) reconstrução ----
/** Desfaz as transformações do split num bloco de seção. */
function undo(blockLines, h) {
  let [head, ...rest] = blockLines;
  const m = head.match(/^(#{2,3}) (.*?)(?: \{#(sec-[\d-]+)\})?$/);
  if (!m || m[2] !== h.text) return {err: `cabeçalho inesperado: "${head}"`};
  if (m[1].length !== Math.max(2, h.level - 1)) return {err: `nível errado em "${h.text}": ${m[1]} (fonte ${'#'.repeat(h.level)})`};
  let text = rest.join('\n');
  text = text.replace(/\[(§[\d.]+)\]\([^)\s]*#sec-[\d-]+\)/g, '$1');
  text = text.replace(/^:::note\n\n([\s\S]*?)\n\n:::$/gm, (_, inner) =>
    inner.split('\n').map((x) => (x ? `> ${x}` : '>')).join('\n'));
  return {lines: [`${'#'.repeat(h.level)} ${h.text}`, ...(rest.length ? text.split('\n') : [])]};
}

const recovered = new Map(); // texto do cabeçalho → linhas
for (const p of pages) {
  if (!(p.sections ?? []).length) continue;
  const content = readGenerated(p.out);
  if (content == null) continue;
  let body = generatedBody(content, p);
  if (body == null) {
    r.error(`[${p.id}] cabeçalho/moldura gerada irreconhecível em ${p.out}`);
    continue;
  }
  if (p.body) {
    const tail = `\n\n${p.body.trimEnd()}\n`;
    if (body.endsWith(tail)) body = body.slice(0, -tail.length) + '\n';
  }
  const bl = body.replace(/\n$/, '').split('\n');
  // localiza os cabeçalhos esperados, em sequência, fora de cercas
  const idx = [];
  let fence = null;
  let k = 0;
  bl.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
    if (fence || k >= p.sections.length) return;
    const hm = line.match(/^#{2,3} (.*?)(?: \{#sec-[\d-]+\})?$/);
    if (hm && hm[1] === p.sections[k]) { idx.push(i); k++; }
  });
  if (idx.length !== p.sections.length || idx[0] !== 0) {
    r.error(`[${p.id}] ${p.out}: cabeçalhos das seções não encontrados em sequência (${idx.length}/${p.sections.length})`);
    continue;
  }
  p.sections.forEach((t, j) => {
    let block = bl.slice(idx[j], j + 1 < idx.length ? idx[j + 1] : bl.length);
    if (j + 1 < idx.length) {
      if (block.at(-1) !== '') { r.error(`[${p.id}] separador ausente antes de "${p.sections[j + 1]}"`); return; }
      block = block.slice(0, -1);
    }
    const u = undo(block, byText.get(t));
    if (u.err) r.error(`[${p.id}] ${u.err}`);
    else recovered.set(t, u.lines);
  });
}
// ---- trechos editoriais (3.1) ----
// `status: publicado`: a página editorial (content/<out>) DEVE escrever o
// cabeçalho da fonte e, logo abaixo, renderizar o partial literal gerado pelo
// split. A reconstrução usa o cabeçalho lido da página + o corpo do partial
// lido do disco (não a fonte), então edição/remoção do trecho, troca de
// cabeçalho, import ausente ou duplicado derrubam o check.
// Fase 5: `status: registrado` não é mais aceito (erro); antes o trecho vinha
// da fonte, com aviso de cobertura tautológica.
const CONTENT_DIR = join(SITE_DIR, 'content');
const importsOf = (file) => {
  const m = new Map(); // variável → caminho absoluto
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const im = line.match(/^import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?\s*$/);
    if (im) m.set(im[1], im[2].startsWith('@site/') ? join(SITE_DIR, im[2].slice(6)) : resolve(dirname(file), im[2]));
  }
  return m;
};
const partialOwner = new Map(); // caminho absoluto do partial → id da entrada
for (const e of manifest.editorial ?? []) for (const t of e.sections ?? []) partialOwner.set(join(CONTENT_DIR, partialPath(e, t)), e.id);
// nenhum partial importado fora da página dona (evita trecho em duas páginas)
const walkC = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walkC(join(d, f)) : [join(d, f)]));
const pageOfEntry = new Map((manifest.editorial ?? []).map((e) => [e.id, join(CONTENT_DIR, e.out)]));
for (const f of walkC(CONTENT_DIR).filter((f) => /\.mdx?$/.test(f))) {
  for (const [, target] of importsOf(f)) {
    if (!target.includes(`/${PARTIAL_DIR}/`)) continue;
    const owner = partialOwner.get(target);
    if (!owner) r.error(`${relative(SITE_DIR, f)} importa partial não registrado: ${relative(SITE_DIR, target)}`);
    else if (pageOfEntry.get(owner) !== f) r.error(`${relative(SITE_DIR, f)} importa trecho de "${owner}" (a página dona é ${relative(SITE_DIR, pageOfEntry.get(owner))})`);
  }
}
let published = 0;
// Fase 6: no snapshot, o Preâmbulo NÃO é versionado (doc 03 R14 / D-21): as páginas
// editoriais seguem a fonte atual. A cobertura do snapshot toma esses trechos da
// cópia congelada da fonte (_fonte/PROTOCOLO.md) e o diz na saída.
if (manifest.snapshot) {
  const gp = generatePartials(manifest, src);
  for (const e of manifest.editorial ?? []) for (const t of e.sections ?? []) {
    const h = byText.get(t);
    const body = partialBody(gp.files.get(partialPath(e, t)));
    if (h && body) recovered.set(t, [`${'#'.repeat(h.level)} ${t}`, ...body]);
  }
}
for (const e of manifest.snapshot ? [] : manifest.editorial ?? []) {
  if (e.status !== 'publicado') {
    // Fase 5: todas as entradas editoriais estão publicadas; "registrado" (trecho
    // tomado da fonte, cobertura tautológica) deixou de ser aceito.
    r.error(`[${e.id}] status "${e.status}": toda entrada editorial precisa estar "publicado" (página com o trecho literal importado); a cobertura não toma mais trechos da fonte`);
    continue;
  }
  published++;
  const file = join(CONTENT_DIR, e.out);
  if (!existsSync(file)) { r.error(`[${e.id}] página editorial publicada inexistente: content/${e.out}`); continue; }
  const lines = readFileSync(file, 'utf8').split('\n');
  const imports = importsOf(file);
  let lastPos = -1;
  for (const t of e.sections ?? []) {
    const h = byText.get(t);
    if (!h) continue;
    const target = join(CONTENT_DIR, partialPath(e, t));
    const vars = [...imports].filter(([, p]) => p === target).map(([v]) => v);
    if (vars.length !== 1) { r.error(`[${e.id}] content/${e.out}: o trecho "${t}" deve ser importado exatamente 1 vez (${vars.length})`); continue; }
    const uses = lines.flatMap((l, i) => (new RegExp(`^<${vars[0]}\\s*/>\\s*$`).test(l) ? [i] : []));
    if (uses.length !== 1) { r.error(`[${e.id}] content/${e.out}: <${vars[0]} /> deve aparecer exatamente 1 vez, sozinho na linha (${uses.length})`); continue; }
    let k = uses[0] - 1;
    while (k >= 0 && lines[k].trim() === '') k--;
    const wantHead = `${'#'.repeat(Math.max(2, h.level - 1))} ${t}`;
    if (lines[k] !== wantHead) { r.error(`[${e.id}] content/${e.out}:${uses[0] + 1}: o trecho "${t}" deve vir logo após o cabeçalho "${wantHead}" (achado: ${JSON.stringify(lines[k] ?? '')})`); continue; }
    if (k <= lastPos) r.error(`[${e.id}] content/${e.out}: trecho "${t}" fora da ordem original`);
    lastPos = k;
    const body = partialBody(existsSync(target) ? readFileSync(target, 'utf8') : null);
    if (!body) { r.error(`[${e.id}] partial ausente/irreconhecível: ${relative(SITE_DIR, target)} (rode npm run split)`); continue; }
    recovered.set(t, [`${'#'.repeat(h.level)} ${t}`, ...body]);
  }
}
// contêineres: só cabeçalho, sem conteúdo próprio (dissolvidos na navegação).
for (const t of manifest.containers ?? []) {
  const h = byText.get(t);
  if (h) recovered.set(t, trimFrame(src.slice(h.line, h.end)));
}

const isFrame = (l) => /^(\s*|---)$/.test(l);
const rebuilt = [];
for (let i = 0; i < (heads[0]?.line ?? src.length); i++) {
  if (!isFrame(src[i])) r.error(`L${i + 1}: texto antes do primeiro cabeçalho não coberto`);
  rebuilt.push(src[i]);
}
let mismatch = 0;
for (const h of heads) { // ordenação pela posição original
  const got = recovered.get(h.text);
  const exp = trimFrame(src.slice(h.line, h.end));
  if (!got) { r.error(`seção não reconstruída: "${h.text}"`); continue; }
  if (got.join('\n') !== exp.join('\n')) {
    mismatch++;
    const n = Math.max(got.length, exp.length);
    for (let i = 0; i < n; i++) if (got[i] !== exp[i]) {
      r.error(`perda/alteração em "${h.text}" (L${h.line + 1 + i}):\n    fonte : ${JSON.stringify(exp[i])}\n    gerado: ${JSON.stringify(got[i])}`);
      break;
    }
  }
  rebuilt.push(...got);
  for (let i = h.line + exp.length; i < h.end; i++) rebuilt.push(src[i]); // moldura (só ---/branco por construção de trimFrame)
}
if (!mismatch && rebuilt.join('\n') !== src.join('\n')) r.error('reconstrução difere do PROTOCOLO.md');

r.finish(`${heads.length}/${heads.length} cabeçalhos, 0 duplicados, ${expected.size} páginas, reconstrução idêntica ao PROTOCOLO.md (${src.length} linhas), ordem original ok; ${manifest.snapshot ? `Preâmbulo (não versionado, D-21) tomado de _fonte/PROTOCOLO.md` : `${published} página(s) editorial(is) com trecho literal verificado`}`);
