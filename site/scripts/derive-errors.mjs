// derive-errors (doc 03 §2.4): o catálogo /especificacao/rascunho/referencia/erros
// é GERADO pelo split (scripts/lib/derive-errors.mjs). Este check confere a
// página gerada contra uma varredura independente da fonte:
//  - todo `type` citado no PROTOCOLO.md (URL …/problems/x, inclusive em blocos
//    de código, ou 1ª coluna de tabela cuja 2ª coluna é status HTTP) tem linha
//    no catálogo; e o catálogo não tem `type` que a fonte não cite;
//  - cada linha tem status HTTP e ao menos uma seção dona.
// Avisa (não falha) sobre grafias mistas hífen × underscore (achado A-01).
import {loadManifest} from './lib/page-map.mjs';
import {readSourceLines} from './lib/split-core.mjs';
import {readGenerated, reporter} from './lib/check-util.mjs';
import {deriveErrors, mixedSpellings} from './lib/derive-errors.mjs';

const r = reporter('derive-errors');
const manifest = loadManifest();
const src = readSourceLines(manifest.sourcePath);
const page = manifest.pages.find((p) => p.derived === 'derive-errors');
if (!page) r.error('page-map.yaml: nenhuma página com derived: derive-errors');

const cited = new Map();
src.forEach((l, i) => {
  const add = (t) => cited.set(t, [...(cited.get(t) ?? []), i + 1]);
  for (const m of l.matchAll(/problems\/([A-Za-z0-9_-]+)/g)) add(m[1]);
  const t = l.match(/^\|\s*`([^`]+)`\s*\|\s*\d{3}\s*\|/);
  if (t) add(t[1]);
});

const content = page && readGenerated(page.out);
if (page && content == null) r.error(`página gerada ausente: ${page.out} (rode npm run split)`);
const rows = new Map();
for (const m of (content ?? '').matchAll(/^\| `([^`]+)` \| ([^|]*) \|.*\| (.*) \|$/gm)) if (m[2].trim() !== 'HTTP') rows.set(m[1], {http: m[2].trim(), secs: m[3]});
for (const [t, ls] of cited) if (!rows.has(t)) r.error(`type "${t}" citado no PROTOCOLO.md (L${ls.join(',')}) ausente do catálogo ${page?.out}`);
for (const [t, row] of rows) {
  if (!cited.has(t)) r.error(`catálogo tem type "${t}" que a fonte não cita`);
  if (!/^\d{3}(, \d{3})*$/.test(row.http)) r.error(`type "${t}" sem status HTTP no catálogo`);
  if (!/#sec-\d/.test(row.secs)) r.error(`type "${t}" sem seção dona no catálogo`);
}

const {entries} = deriveErrors(src);
const {hy, us, twins} = mixedSpellings(entries);
if (hy.length && us.length) r.warn(`A-01: grafias mistas — hífen (${hy.join(', ')}) × underscore (${us.join(', ')})`);
for (const [a, b] of twins) r.warn(`A-01: o mesmo erro aparece como ${a} e ${b}; o catálogo mantém as duas linhas (decisão D-07)`);
for (const e of entries) if (e.http.size > 1) r.warn(`type ${e.type} com mais de um status HTTP na fonte: ${[...e.http].join(', ')}`);

r.finish(`${rows.size} type(s) no catálogo, ${cited.size} citado(s) na fonte, todos presentes e com seção dona`);
