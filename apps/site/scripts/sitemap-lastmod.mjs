// Completa o <lastmod> do sitemap das páginas da Especificação em rascunho. O Docusaurus
// usa a data do último commit de cada arquivo (showLastUpdateTime), mas essas páginas são
// geradas no build a partir de spec/PROTOCOLO.md e não estão no git: a data delas é a do
// último commit do PROTOCOLO.md. Sem git (ex.: build da imagem Docker), não faz nada.
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {REPO_ROOT, SITE_DIR} from './lib/page-map.mjs';

const file = join(SITE_DIR, 'build', 'sitemap.xml');
const git = spawnSync('git', ['log', '-1', '--format=%cs', '--', 'spec/PROTOCOLO.md'], {cwd: REPO_ROOT, encoding: 'utf8'});
const date = git.status === 0 ? git.stdout.trim() : '';
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.log('sitemap-lastmod: sem histórico git do PROTOCOLO.md; sitemap mantido como está');
  process.exit(0);
}
let n = 0;
const RASCUNHO = /<loc>[^<]*\/especificacao\/rascunho(?:\/[^<]*)?<\/loc>/;
const xml = readFileSync(file, 'utf8').replace(/<url>([\s\S]*?)<\/url>/g, (all, body) => {
  if (body.includes('<lastmod>') || !RASCUNHO.test(body)) return all;
  n++;
  return `<url>${body.replace('</loc>', `</loc><lastmod>${date}</lastmod>`)}</url>`;
});
writeFileSync(file, xml);
console.log(`sitemap-lastmod: ok — ${n} página(s) da spec em rascunho com lastmod ${date} (último commit do PROTOCOLO.md)`);
