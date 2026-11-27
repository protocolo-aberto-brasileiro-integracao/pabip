// snapshot-version (Fase 6; doc 03 §2.5): congela uma versão da Especificação.
// Uso: node scripts/snapshot-version.mjs v0.4 [--force]
//
// Roda o MESMO split (lib/split-core.mjs) sobre o PROTOCOLO.md atual e grava:
//   spec_versioned_docs/version-<v>/            páginas da spec (como .generated/spec)
//   spec_versioned_docs/version-<v>/_fonte/     PROTOCOLO.md e page-map.yaml usados (cópia exata)
//                                               + origem.json (sha256 da fonte = prova de origem)
//   spec_versioned_sidebars/version-<v>-sidebars.json
//   spec_versions.json                          (versão nova primeiro)
// Pastas com "_" não viram rota no Docusaurus. Nunca usa `docusaurus docs:version`
// (que copiaria o texto já transformado, sem prova de origem).
//
// O repositório ainda não tem commits nem tags (doc 03 R9): por isso a origem é o
// arquivo atual, identificado pelo sha256. Quando houver tag git, registre-a em
// origem.json (`git`), sem mudar o resto.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {pathToFileURL} from 'node:url';
import {MANIFEST_PATH, REPO_ROOT, SITE_DIR, SNAPSHOT_DOCS_DIR, SNAPSHOT_FONTE, loadManifest, snapshotDir} from './lib/page-map.mjs';
import {generateSpec, readSourceLines} from './lib/split-core.mjs';
import {openapiConfig} from './lib/openapi.mjs';

const args = process.argv.slice(2);
const version = args.find((a) => !a.startsWith('--'));
const force = args.includes('--force');
if (!version || !/^v\d+\.\d+(?:\.\d+)?$/.test(version)) {
  console.error('uso: node scripts/snapshot-version.mjs v0.4 [--force]');
  process.exit(1);
}
const sha = (buf) => createHash('sha256').update(buf).digest('hex');

delete process.env.PABIP_SPEC_VERSION; // o snapshot sempre parte da fonte atual
const manifest = loadManifest();
const raw = readFileSync(manifest.sourcePath);
const lines = readSourceLines(manifest.sourcePath);

// O rótulo do documento (cabeçalho do PROTOCOLO.md) precisa ser a versão pedida.
const header = lines.slice(0, 12).join('\n');
if (!new RegExp(`\\b${version.replace(/\./g, '\\.')}\\b`).test(header)) {
  console.error(`[snapshot] o cabeçalho do PROTOCOLO.md não declara ${version}; nada foi gravado.`);
  process.exit(1);
}

const {files, errors} = generateSpec(manifest, lines);
if (errors.length) {
  console.error(`[snapshot] split FALHOU (nada foi gravado):\n${errors.join('\n')}`);
  process.exit(1);
}

const dest = snapshotDir(version);
if (existsSync(dest) && !force) {
  console.error(`[snapshot] ${relative(SITE_DIR, dest)} já existe (versões são congeladas). Use --force para regravar.`);
  process.exit(1);
}

const api = openapiConfig(manifest);
const origem = {
  versao: version,
  fonte: 'PROTOCOLO.md',
  sha256: sha(raw),
  bytes: raw.length,
  linhas: lines.length,
  manifesto: 'page-map.yaml',
  manifesto_sha256: sha(readFileSync(MANIFEST_PATH)),
  openapi: relative(REPO_ROOT, api.yamlPath),
  openapi_sha256: sha(readFileSync(api.yamlPath)),
  git: null,
  nota: 'Repositório sem commits/tags no momento do snapshot (doc 03 R9): a origem é o arquivo atual, identificado pelo sha256. O Preâmbulo não é versionado (D-21): as páginas editoriais seguem a fonte atual.',
  paginas: files.size,
};

const tmp = `${dest}.tmp-${process.pid}`;
rmSync(tmp, {recursive: true, force: true});
for (const [out, content] of files) {
  const f = join(tmp, out.replace(/^spec\//, ''));
  mkdirSync(dirname(f), {recursive: true});
  writeFileSync(f, content);
}
mkdirSync(join(tmp, SNAPSHOT_FONTE), {recursive: true});
writeFileSync(join(tmp, SNAPSHOT_FONTE, 'PROTOCOLO.md'), raw);
writeFileSync(join(tmp, SNAPSHOT_FONTE, 'page-map.yaml'), readFileSync(MANIFEST_PATH));
writeFileSync(join(tmp, SNAPSHOT_FONTE, 'origem.json'), `${JSON.stringify(origem, null, 2)}\n`);
writeFileSync(join(tmp, SNAPSHOT_FONTE, 'README.md'),
  `# Fonte congelada da Especificação ${version}\n\nCópia exata do PROTOCOLO.md e do page-map.yaml usados por \`scripts/snapshot-version.mjs\`.\nsha256 da fonte: \`${origem.sha256}\`. Não editar: \`npm run check:snapshots\` confere hash e regeneração.\n`);

// Sidebar congelada: a mesma da aba Especificação, resolvida agora (JSON estático).
const {default: sidebars} = await import(pathToFileURL(join(SITE_DIR, 'sidebars', 'spec.js')).href);
const sbDir = join(SITE_DIR, 'spec_versioned_sidebars');
mkdirSync(sbDir, {recursive: true});

mkdirSync(SNAPSHOT_DOCS_DIR, {recursive: true});
rmSync(dest, {recursive: true, force: true});
renameSync(tmp, dest);
writeFileSync(join(sbDir, `version-${version}-sidebars.json`), `${JSON.stringify(sidebars, null, 2)}\n`);

const vf = join(SITE_DIR, 'spec_versions.json');
const versions = existsSync(vf) ? JSON.parse(readFileSync(vf, 'utf8')) : [];
writeFileSync(vf, `${JSON.stringify([version, ...versions.filter((v) => v !== version)], null, 2)}\n`);

console.log(`[snapshot] ${version}: ${files.size} páginas em ${relative(SITE_DIR, dest)}; fonte sha256 ${origem.sha256}`);
