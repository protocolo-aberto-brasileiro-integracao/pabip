// check-openapi (doc 03 §4.4 item 4; subetapa 3.2): o OpenAPI de spec/openapi/ é
// coerente com a especificação. Erros:
//  - `x-protocol-version` ≠ rótulo do documento (PROTOCOLO.md, cabeçalho);
//    `info.version`/enum de X-API-Version ≠ valor de §1.3;
//  - `type` de erro do yaml que não existe na fonte (nem na outra grafia);
//    status HTTP do exemplo ≠ status da fonte para aquele `type`;
//  - escopo citado no yaml fora da tabela de §3.4; escopo exigido de cada
//    operação ≠ manifesto; operação do yaml sem entrada no manifesto (ou o
//    contrário); caminho que não aparece em nenhuma das seções mapeadas;
//  - grandeza (1 MB, 100 req/s…) do yaml que não existe na fonte;
//  - spec embutida no html ≠ yaml (os dois arquivos de spec/openapi/ divergem).
// Avisos (não falham): `type` em grafia diferente da fonte (achado A-01).
// Modo `--published <dir>`: confere a cópia publicada (servers neutros, D-09;
// html autocontido e coerente com o yaml publicado).
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import yaml from 'js-yaml';
import {SITE_DIR, loadManifest} from './lib/page-map.mjs';
import {readSourceLines} from './lib/split-core.mjs';
import {reporter} from './lib/check-util.mjs';
import {deriveErrors} from './lib/derive-errors.mjs';
import {QTY_RE, normQty, sectionOfLines, sourceQuantities} from './lib/literals.mjs';
import {embeddedSpec, openapiConfig, operations, opScope, publishedProblems, readHtmlText, readSpecText} from './lib/openapi.mjs';

const r = reporter('check-openapi');
const manifest = loadManifest();
const cfg = openapiConfig(manifest);

const pubIdx = process.argv.indexOf('--published');
if (pubIdx > 0) {
  const dir = join(SITE_DIR, process.argv[pubIdx + 1] ?? 'build/api');
  const y = join(dir, cfg.yamlName);
  const h = join(dir, cfg.htmlName);
  for (const f of [y, h]) if (!existsSync(f)) r.error(`cópia publicada ausente: ${f}`);
  if (existsSync(y) && existsSync(h)) for (const p of publishedProblems(readFileSync(y, 'utf8'), readFileSync(h, 'utf8'))) r.error(`${process.argv[pubIdx + 1]}: ${p}`);
  for (const f of ['serve.py']) if (existsSync(join(dir, f))) r.error(`${f} não pode ser publicado (D-09)`);
  r.finish(`cópia publicada em ${process.argv[pubIdx + 1]}: servers neutros, html autocontido e igual ao yaml`);
  process.exit(0);
}

const src = readSourceLines(manifest.sourcePath);
const text = readSpecText(cfg);
const spec = yaml.load(text);

// versões
const docLabel = src.slice(0, 15).join(' ').match(/\bv\d+\.\d+\b/)?.[0];
if (spec.info?.['x-protocol-version'] !== docLabel) r.error(`x-protocol-version "${spec.info?.['x-protocol-version']}" ≠ rótulo do documento "${docLabel}"`);
const apiVersion = src.join('\n').match(/X-API-Version: (\d+)/)?.[1];
if (String(spec.info?.version) !== apiVersion) r.error(`info.version "${spec.info?.version}" ≠ X-API-Version "${apiVersion}" de §1.3`);
const enumV = spec.components?.parameters?.ApiVersionHeader?.schema?.enum;
if (enumV && !enumV.map(String).includes(apiVersion)) r.error(`ApiVersionHeader.enum ${JSON.stringify(enumV)} sem "${apiVersion}"`);

// tipos de erro
const {entries} = deriveErrors(src);
const srcTypes = new Map(entries.map((e) => [e.type, e]));
const examples = [];
(function walk(node, path) {
  if (Array.isArray(node)) node.forEach((n, i) => walk(n, `${path}[${i}]`));
  else if (node && typeof node === 'object') {
    if (typeof node.type === 'string' && node.type.includes('/problems/')) examples.push({type: node.type.split('/problems/')[1], status: node.status, path});
    for (const [k, v] of Object.entries(node)) walk(v, `${path}.${k}`);
  }
})(spec, '$');
const yamlTypes = new Set([...text.matchAll(/problems\/([A-Za-z0-9_-]+)/g)].map((m) => m[1]));
for (const t of yamlTypes) {
  if (srcTypes.has(t)) continue;
  const twin = [t.replace(/-/g, '_'), t.replace(/_/g, '-')].find((x) => srcTypes.has(x));
  if (twin) r.warn(`A-01: o yaml usa "${t}", a fonte usa "${twin}"`);
  else r.error(`type "${t}" do yaml não existe no PROTOCOLO.md`);
}
for (const ex of examples) {
  const e = srcTypes.get(ex.type) ?? srcTypes.get(ex.type.replace(/-/g, '_')) ?? srcTypes.get(ex.type.replace(/_/g, '-'));
  if (e && ex.status != null && !e.http.has(String(ex.status))) r.error(`${ex.path}: type ${ex.type} com status ${ex.status}; na fonte: ${[...e.http].join(', ')}`);
}
// type citado por operação: avisa quando a seção dona da operação usa outra grafia
const secOf = sectionOfLines(src);
const typesInSection = (n) => new Set(entries.filter((e) => e.refs.some((x) => x.section === n)).map((e) => e.type));

// escopos (§3.4)
const scopeRows = new Set(src.flatMap((l, i) => (secOf[i] === '3.4' ? [...l.matchAll(/^\|\s*`([a-z-]+(?::[a-z-]+){1,2})`/g)].map((m) => m[1]) : [])));
if (!scopeRows.size) r.error('tabela de escopos de §3.4 não encontrada na fonte');
for (const m of new Set([...text.matchAll(/\b([a-z-]+:[a-z-]+:(?:read|write))\b/g)].map((x) => x[1])))
  if (!scopeRows.has(m)) r.error(`escopo "${m}" do yaml não existe em §3.4`);

// operações × manifesto
const deref = (node, depth = 0) => {
  if (Array.isArray(node)) return node.map((n) => deref(n, depth));
  if (!node || typeof node !== 'object') return node;
  if (typeof node.$ref === 'string' && node.$ref.startsWith('#/') && depth < 8)
    return deref(node.$ref.slice(2).split('/').reduce((o, k) => o?.[k], spec), depth + 1);
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, deref(v, depth)]));
};
const ops = operations(spec);
const mapped = new Map(cfg.endpoints.map((e) => [e.op, e]));
for (const o of ops) {
  const e = mapped.get(o.key);
  if (!e) { r.error(`operação ${o.key} do yaml sem entrada em page-map.yaml (openapi.endpoints)`); continue; }
  if (!scopeRows.has(e.scope)) r.error(`${o.key}: escopo do manifesto "${e.scope}" não existe em §3.4`);
  const s = opScope(o.op);
  if (s !== e.scope) r.error(`${o.key}: escopo exigido no yaml "${s}" ≠ manifesto "${e.scope}"`);
  const pathRe = new RegExp(o.path.replace(/\{[^}]+\}/g, '\\{[^}]+\\}').replace(/\//g, '\\/'));
  if (!src.some((l, i) => e.sections.includes(secOf[i]) && pathRe.test(l))) r.error(`${o.key}: caminho não aparece em nenhuma das seções mapeadas (${e.sections.map((n) => `§${n}`).join(', ')})`);
  // types da operação (com $ref resolvido) × types citados nas seções dela
  const own = new Set(e.sections.flatMap((n) => [...typesInSection(n)]));
  const opTypes = new Set([...JSON.stringify(deref(o.op.responses ?? {}), (k, v) => (k === 'schema' ? undefined : v)).matchAll(/problems\/([A-Za-z0-9_-]+)/g)].map((m) => m[1]));
  for (const t of opTypes) {
    if (own.has(t) || !srcTypes.has(t)) continue;
    const twin = [t.replace(/_/g, '-'), t.replace(/-/g, '_')].find((x) => x !== t && srcTypes.has(x));
    const where = (x) => [...new Set(srcTypes.get(x).refs.map((q) => `§${q.section}`))].join(', ');
    r.warn(`${o.key}: type ${t} (${where(t)}) não é citado nas seções da operação${twin ? `; A-01: a fonte também usa ${twin} (${where(twin)})` : ''}`);
  }
}
for (const k of mapped.keys()) if (!ops.some((o) => o.key === k)) r.error(`page-map.yaml mapeia ${k}, que não existe no yaml`);

// grandezas
const known = sourceQuantities(src);
for (const m of new Set([...text.matchAll(QTY_RE)].map((x) => x[0]))) {
  const [, v, u] = m.match(new RegExp(QTY_RE.source, 'iu'));
  if (!known.has(normQty(v, u))) r.error(`grandeza "${m}" do yaml não existe no PROTOCOLO.md`);
}

// html × yaml (os dois arquivos de spec/openapi/)
try {
  if (JSON.stringify(embeddedSpec(readHtmlText(cfg))) !== JSON.stringify(spec)) r.error(`spec embutida em spec/openapi/${cfg.htmlName} difere de spec/openapi/${cfg.yamlName}`);
} catch (e) {
  r.error(e.message);
}

r.finish(`${ops.length} operações, ${yamlTypes.size} type(s) e ${scopeRows.size} escopos de §3.4 conferidos; x-protocol-version ${docLabel}, X-API-Version ${apiVersion}`);
