// check-placeholders (doc 03 §6 Fase 5; antecipado na subetapa 3.1).
// Placeholders de decisão do dono só existem como <Dono id="D-xx">…</Dono>
// (componente que só renderiza com PABIP_DRAFT=1).
// - "[DONO]" literal em content/ é sempre erro (apareceria no build de release).
// - <Dono> em content/ sem PABIP_DRAFT=1 é erro: bloqueia o build de release.
// - Com `--build <dir>`: sem PABIP_DRAFT=1, nenhum HTML pode conter "[DONO" nem
//   class="pabip-dono" (prova na saída, não só na fonte).
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {reporter} from './lib/check-util.mjs';
import {eachProseLine, editorialFiles} from './lib/content-files.mjs';

const r = reporter('check-placeholders');
const draft = process.env.PABIP_DRAFT === '1';
let n = 0;
for (const f of editorialFiles()) {
  eachProseLine(f, (line, i) => {
    const where = `${relative(SITE_DIR, f)}:${i + 1}`;
    if (/\[DONO[^\]]*\]/.test(line.replace(/`[^`]*`/g, ''))) r.error(`${where}: "[DONO]" literal; use <Dono id="D-xx">…</Dono> (só aparece com PABIP_DRAFT=1)`);
    const c = (line.match(/<Dono\b/g) ?? []).length;
    n += c;
    if (c && !draft) r.error(`${where}: placeholder <Dono> pendente — build de release bloqueado (defina PABIP_DRAFT=1 para rascunho ou resolva a decisão)`);
  });
}
const bi = process.argv.indexOf('--build');
if (bi > 0 && !draft) {
  const dir = join(SITE_DIR, process.argv[bi + 1] ?? 'build');
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  for (const f of walk(dir).filter((f) => f.endsWith('.html'))) {
    const t = readFileSync(f, 'utf8');
    if (t.includes('[DONO') || t.includes('pabip-dono')) r.error(`${relative(SITE_DIR, f)}: placeholder [DONO] na saída do build de release`);
  }
}
r.finish(`${n} placeholder(s) <Dono>; ${draft ? 'modo rascunho (PABIP_DRAFT=1)' : 'build de release sem placeholders'}`);
