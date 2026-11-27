// check-snapshots (Fase 6): para cada versão de spec_versions.json,
//  1. prova de origem: sha256 de _fonte/PROTOCOLO.md e _fonte/page-map.yaml == origem.json;
//  2. sem edição à mão: regenerar as páginas a partir da fonte congelada dá o mesmo
//     conteúdo do disco (a página derivada do OpenAPI só é comparada se o yaml atual
//     tiver o mesmo sha256 registrado; senão, aviso);
//  3. sidebar congelada presente; nenhuma página órfã;
//  4. check-coverage, check-normative e check-anchors sobre o snapshot
//     (PABIP_SPEC_VERSION=<v>), contra a fonte congelada.
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {SITE_DIR, SNAPSHOT_FONTE, snapshotDir} from './lib/page-map.mjs';
import {reporter} from './lib/check-util.mjs';

const r = reporter('check-snapshots');
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const vf = join(SITE_DIR, 'spec_versions.json');
const versions = existsSync(vf) ? JSON.parse(readFileSync(vf, 'utf8')) : [];
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const summary = [];

for (const v of versions) {
  const dir = snapshotDir(v);
  const fonte = join(dir, SNAPSHOT_FONTE);
  const origemFile = join(fonte, 'origem.json');
  if (!existsSync(origemFile)) { r.error(`${v}: ${relative(SITE_DIR, origemFile)} ausente`); continue; }
  const origem = JSON.parse(readFileSync(origemFile, 'utf8'));
  if (origem.versao !== v) r.error(`${v}: origem.json declara versão ${origem.versao}`);
  if (sha(join(fonte, 'PROTOCOLO.md')) !== origem.sha256) r.error(`${v}: _fonte/PROTOCOLO.md não bate com o sha256 de origem.json (fonte congelada alterada)`);
  if (sha(join(fonte, 'page-map.yaml')) !== origem.manifesto_sha256) r.error(`${v}: _fonte/page-map.yaml não bate com o sha256 de origem.json`);
  if (!existsSync(join(SITE_DIR, 'spec_versioned_sidebars', `version-${v}-sidebars.json`))) r.error(`${v}: sidebar congelada ausente`);

  // 2. regeneração a partir da fonte congelada (em processo filho, com o manifesto congelado).
  const regen = spawnSync('node', ['--input-type=module', '-e', `
    import {loadManifest} from './scripts/lib/page-map.mjs';
    import {generateSpec} from './scripts/lib/split-core.mjs';
    const m = loadManifest();
    const {files, errors} = generateSpec(m);
    process.stdout.write(JSON.stringify({errors, files: [...files], derived: m.pages.filter((p) => p.derived === 'openapi').map((p) => p.out)}));
  `], {cwd: SITE_DIR, env: {...process.env, PABIP_SPEC_VERSION: v}, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
  if (regen.status !== 0) { r.error(`${v}: regeneração falhou: ${regen.stderr}`); continue; }
  const {errors, files, derived} = JSON.parse(regen.stdout);
  for (const e of errors) r.error(`${v}: ${e}`);
  const apiSame = existsSync(join(SITE_DIR, '..', origem.openapi)) && sha(join(SITE_DIR, '..', origem.openapi)) === origem.openapi_sha256;
  if (!apiSame) r.warn(`${v}: o OpenAPI atual difere do registrado no snapshot; a página derivada não foi comparada`);
  const expected = new Map(files.map(([out, c]) => [out.replace(/^spec\//, ''), c]));
  const onDisk = walk(dir).map((f) => relative(dir, f).split('\\').join('/')).filter((f) => !f.startsWith('_'));
  for (const f of onDisk) if (!expected.has(f)) r.error(`${v}: página órfã no snapshot: ${f}`);
  let same = 0;
  for (const [f, c] of expected) {
    const file = join(dir, f);
    if (!existsSync(file)) { r.error(`${v}: página ausente no snapshot: ${f}`); continue; }
    if (!apiSame && derived.includes(`spec/${f}`)) continue;
    if (readFileSync(file, 'utf8') !== c) r.error(`${v}: ${f} difere da regeneração a partir de _fonte/ (edição à mão?)`);
    else same++;
  }

  // 4. checks de integridade sobre o snapshot.
  for (const check of ['check-coverage', 'check-normative', 'check-anchors']) {
    const res = spawnSync('node', [`scripts/${check}.mjs`], {cwd: SITE_DIR, env: {...process.env, PABIP_SPEC_VERSION: v}, encoding: 'utf8'});
    process.stdout.write(res.stdout);
    if (res.status !== 0) r.error(`${v}: ${check} falhou:\n${res.stderr}`);
  }
  const current = sha(join(SITE_DIR, '..', 'spec', 'PROTOCOLO.md')) === origem.sha256;
  summary.push(`${v} (${same}/${expected.size} páginas iguais à regeneração; fonte ${origem.sha256.slice(0, 12)}…${current ? ', = PROTOCOLO.md atual' : ', PROTOCOLO.md atual já mudou'})`);
}

r.finish(versions.length ? summary.join('; ') : 'nenhum snapshot (spec_versions.json ausente)');
