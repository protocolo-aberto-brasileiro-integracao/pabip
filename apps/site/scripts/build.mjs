// Pipeline de build (Fase 5). Dois modos, explícitos:
//   npm run build          → RASCUNHO local (PABIP_DRAFT=1): placeholders <Dono id="D-xx">
//                            ficam visíveis no HTML e nos .md, marcados "[DONO D-xx]".
//                            É o modo de `test:e2e` e do dia a dia enquanto houver
//                            decisões do dono pendentes.
//   npm run build:release  → RELEASE estrito (sem PABIP_DRAFT): o check-placeholders
//                            FALHA se houver qualquer <Dono> no conteúdo, e a saída
//                            é conferida para não conter "[DONO"/pabip-dono.
// Mesmas etapas nos dois modos (antes eram prebuild/postbuild do npm):
//   check → sync:brand → check:contrast → build:api → docusaurus build →
//   build-redirects → sitemap-lastmod → build-llms → check-llms → check:brand → check-placeholders --build →
//   check-openapi --published.
import {spawnSync} from 'node:child_process';
import {SITE_DIR} from './lib/page-map.mjs';

const release = process.argv.includes('--release');
const env = {...process.env};
if (release) {
  if (env.PABIP_DRAFT === '1') {
    console.error('[build] build:release não aceita PABIP_DRAFT=1 (use `npm run build` para rascunho).');
    process.exit(1);
  }
  delete env.PABIP_DRAFT;
} else env.PABIP_DRAFT = '1';

console.log(`[build] modo ${release ? 'RELEASE (estrito: <Dono> bloqueia)' : 'RASCUNHO (PABIP_DRAFT=1: <Dono> visível)'}`);
const steps = [
  ['npm', ['run', 'check']],
  ['npm', ['run', 'sync:brand']],
  ['npm', ['run', 'check:contrast']],
  ['npm', ['run', 'build:api']],
  ['npm', ['run', 'docusaurus', '--', 'build', ...process.argv.slice(2).filter((a) => a !== '--release')]],
  ['node', ['scripts/build-redirects.mjs']],
  ['node', ['scripts/sitemap-lastmod.mjs']],
  ['node', ['scripts/build-llms.mjs']],
  ['node', ['scripts/check-llms.mjs']],
  ['npm', ['run', 'check:brand']],
  ['node', ['scripts/check-placeholders.mjs', '--build', 'build']],
  ['node', ['scripts/check-openapi.mjs', '--published', 'build/api']],
];
for (const [cmd, args] of steps) {
  const r = spawnSync(cmd, args, {cwd: SITE_DIR, env, stdio: 'inherit'});
  if (r.status !== 0) {
    console.error(`[build] ✗ falhou em: ${cmd} ${args.join(' ')} (modo ${release ? 'release' : 'rascunho'})`);
    process.exit(r.status ?? 1);
  }
}
console.log(`[build] ok — modo ${release ? 'release' : 'rascunho'}`);
