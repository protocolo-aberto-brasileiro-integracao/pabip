// PROTOCOLO.md → .generated/spec/*.md, guiado por page-map.yaml.
// Ver docs-plano/03-plano-implementacao-site.md §2.3. A geração em si está em
// lib/split-core.mjs; aqui só validamos e gravamos de forma ATÔMICA: nada é
// escrito se houver erro, e a pasta nova substitui a antiga por rename.
import {existsSync, mkdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {SITE_DIR, docId, loadManifest, specPages} from './lib/page-map.mjs';
import {PARTIAL_DIR, generatePartials, generateSpec} from './lib/split-core.mjs';

const OUT_ROOT = join(SITE_DIR, '.generated');
const SPEC_DIR = join(OUT_ROOT, 'spec');
const TMP_DIR = join(OUT_ROOT, `.spec-tmp-${process.pid}`);
const OLD_DIR = join(OUT_ROOT, `.spec-old-${process.pid}`);

const manifest = loadManifest();
const {files, errors, heads} = generateSpec(manifest);
// 3.1: trechos literais do Preâmbulo para as páginas editoriais.
const partials = generatePartials(manifest);
errors.push(...partials.errors);
if (errors.length) {
  console.error(`[split] FALHOU (nada foi gravado):\n${errors.join('\n')}`);
  process.exit(1);
}

rmSync(TMP_DIR, {recursive: true, force: true});
for (const [out, content] of files) {
  const file = join(TMP_DIR, out.replace(/^spec\//, ''));
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, content);
}
if (existsSync(SPEC_DIR)) renameSync(SPEC_DIR, OLD_DIR);
renameSync(TMP_DIR, SPEC_DIR);
rmSync(OLD_DIR, {recursive: true, force: true});

// Partials: content/<tab>/_protocolo/ (gitignored), também por troca atômica.
const byTab = new Map();
for (const [p, c] of partials.files) {
  const tab = p.split('/')[0];
  if (!byTab.has(tab)) byTab.set(tab, []);
  byTab.get(tab).push([p, c]);
}
for (const [tab, list] of byTab) {
  const dir = join(SITE_DIR, 'content', tab, PARTIAL_DIR);
  const tmp = `${dir}.tmp-${process.pid}`;
  const old = `${dir}.old-${process.pid}`;
  rmSync(tmp, {recursive: true, force: true});
  mkdirSync(tmp, {recursive: true});
  for (const [p, c] of list) writeFileSync(join(tmp, p.split('/').at(-1)), c);
  if (existsSync(dir)) renameSync(dir, old);
  renameSync(tmp, dir);
  rmSync(old, {recursive: true, force: true});
}

// Fase 6: rota de impressão /especificacao/rascunho/imprimir — todas as páginas da
// spec (Rascunho) em uma, na ordem da sidebar, sem navegação (src/components/PrintSpec.js).
// O arquivo é gerado (gitignored); cada página entra por import do .md gerado, então
// passa pelo mesmo loader da aba Especificação (realce normativo, tabelas, links).
{
  const order = [
    ...specPages(manifest).filter((p) => !p.group),
    ...manifest.groups.flatMap((g) => specPages(manifest).filter((p) => p.group === g.id)),
  ];
  const imports = order.map((p, i) => `import P${i} from '@site/.generated/${p.out}';`);
  const list = order.map((p, i) => `  {id: ${JSON.stringify(docId(p))}, title: ${JSON.stringify(p.title.replace(/`/g, ''))}, group: ${JSON.stringify(manifest.groups.find((g) => g.id === p.group)?.label ?? null)}, Content: P${i}},`);
  const page = [
    '// Gerado por site/scripts/split-protocolo.mjs (Fase 6). Não editar.',
    "import React from 'react';",
    "import PrintSpec from '@site/src/components/PrintSpec';",
    ...imports,
    '',
    'const PAGES = [',
    ...list,
    '];',
    '',
    `export default function Imprimir() {
  return <PrintSpec pages={PAGES} version=${JSON.stringify(manifest.version_path)} />;
}`,
    '',
  ].join('\n');
  const dir = join(SITE_DIR, 'src', 'pages', 'especificacao', manifest.version_path);
  mkdirSync(dir, {recursive: true});
  writeFileSync(join(dir, 'imprimir.js'), page);
}

console.log(`[split] ${partials.files.size} trecho(s) literal(is) do Preâmbulo em content/*/${PARTIAL_DIR}`);
console.log(`[split] ${files.size} páginas geradas em .generated/spec a partir de ${heads.length} cabeçalhos`);
