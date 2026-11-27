// Idempotência (doc 03 §6, Fase 1): gera a spec 2× em memória, compara os
// hashes entre si e com .generated/spec em disco (pega edição manual ou
// arquivo velho).
import {createHash} from 'node:crypto';
import {loadManifest} from './lib/page-map.mjs';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {generatePartials, generateSpec} from './lib/split-core.mjs';
import {readGenerated, reporter} from './lib/check-util.mjs';

const r = reporter('check-idempotent');
const digest = (files) => {
  const h = createHash('sha256');
  for (const k of [...files.keys()].sort()) h.update(`${k}\0${files.get(k)}\0`);
  return h.digest('hex');
};
const a = generateSpec(loadManifest());
const b = generateSpec(loadManifest());
for (const e of [...a.errors]) r.error(e);
const ha = digest(a.files);
const hb = digest(b.files);
if (ha !== hb) r.error(`duas gerações diferem (${ha.slice(0, 12)} ≠ ${hb.slice(0, 12)})`);
const disk = new Map([...a.files.keys()].map((k) => [k, readGenerated(k) ?? '']));
const hd = digest(disk);
for (const [k, v] of a.files) if (disk.get(k) !== v) r.error(`${k} em disco difere da geração (rode npm run split; não edite .generated)`);
// 3.1: partials do Preâmbulo (content/<tab>/_protocolo/).
const pa = generatePartials(loadManifest());
const pb = generatePartials(loadManifest());
for (const e of pa.errors) r.error(e);
if (digest(pa.files) !== digest(pb.files)) r.error('duas gerações de partials diferem');
for (const [k, v] of pa.files) {
  const f = join(SITE_DIR, 'content', k);
  if (!existsSync(f) || readFileSync(f, 'utf8') !== v) r.error(`content/${k} em disco difere da geração (rode npm run split; não edite _protocolo)`);
}
r.finish(`sha256 ${ha.slice(0, 16)} (2 gerações + disco iguais); ${pa.files.size} partial(is) ok`);
