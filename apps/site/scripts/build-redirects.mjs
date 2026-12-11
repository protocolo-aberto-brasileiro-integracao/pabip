// Grava build/_redirects (lido por scripts/deploy-aws.sh para a CloudFront Function): os aliases de redirects.mjs
// viram 301 no servidor, aplicados antes de servir qualquer arquivo. Sem isso, crawlers
// e LLMs que não executam JavaScript veriam páginas vazias de meta-refresh na raiz e nos
// aliases. Roda no build (scripts/build.mjs), depois do docusaurus build.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {SERVER_ONLY_REDIRECTS, SITE_REDIRECTS} from '../redirects.mjs';

const lines = ['# Gerado por scripts/build-redirects.mjs a partir de redirects.mjs. Não editar.'];
for (const {from, to} of [...SERVER_ONLY_REDIRECTS, ...SITE_REDIRECTS]) {
  for (const f of [from].flat()) {
    if (!/^\/[^\s]*$/.test(f) || !/^\/[^\s]*$/.test(to)) throw new Error(`redirect inválido: ${f} -> ${to}`);
    lines.push(`${f} ${to} 301`);
  }
}
writeFileSync(join(SITE_DIR, 'build', '_redirects'), `${lines.join('\n')}\n`);
console.log(`build-redirects: ok — ${lines.length - 1} redirecionamento(s) 301 em build/_redirects`);
