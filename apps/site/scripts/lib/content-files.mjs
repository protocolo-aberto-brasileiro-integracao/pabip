// Arquivos editoriais (content/**.md(x)) fora dos partials gerados (_protocolo/)
// e iteração de linhas fora de blocos de código cercados. Subetapa 3.1.
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR} from './page-map.mjs';
import {PARTIAL_DIR} from './split-core.mjs';

export const CONTENT_DIR = join(SITE_DIR, 'content');

export function editorialFiles(dir = CONTENT_DIR) {
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  return walk(dir).filter((f) => /\.mdx?$/.test(f) && !f.includes(`/${PARTIAL_DIR}/`));
}

/** Chama fn(linha, índice) para cada linha fora de cercas ``` / ~~~. */
export function eachProseLine(file, fn) {
  let fence = null;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; return; }
    if (!fence) fn(line, i);
  });
}
