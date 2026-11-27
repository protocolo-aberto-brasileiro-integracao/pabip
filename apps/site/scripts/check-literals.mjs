// check-literals (doc 03 §2.4): valores normativos repetidos nas páginas
// editoriais (content/**) DEVEM ser idênticos a um valor que existe no
// PROTOCOLO.md (mesma grandeza e unidade) e a linha DEVE remeter à norma por
// link para a Especificação. Objetivo: um guia nunca diverge da norma (R3).
// Partials _protocolo/ ficam de fora (são a fonte).
//
// 3.2 (reforço): o link da linha precisa apontar para uma seção onde AQUELE
// valor aparece na fonte (âncora #sec-x-y, ou página da spec que contém a
// seção). Ex.: "60 req/min" (§4.1) com link só para §6.5 (onde o limite é
// 50 req/min) falha. Unidades e números por extenso comuns são reconhecidos
// ("dez segundos" = "10 s"; "requisições por minuto" = "req/min").
// Lista do plano (1 MB, 100/300 req/s, 10 s, 500 eventos, 5 min, 4 h, 7 dias,
// 120/60/50 req/min) é exigida na fonte: se a fonte mudar, o check avisa.
import {relative} from 'node:path';
import {SITE_DIR, loadManifest} from './lib/page-map.mjs';
import {readSourceLines} from './lib/split-core.mjs';
import {reporter} from './lib/check-util.mjs';
import {eachProseLine, editorialFiles} from './lib/content-files.mjs';
import {QTY_RE, linkedSections, normQty, sourceQuantities} from './lib/literals.mjs';

export {QTY_RE};
const PLAN = ['1 MB', '100 req/s', '300 req/s', '10 s', '500 eventos', '5 min', '4 h', '7 dias', '120 req/min', '60 req/min', '50 req/min'];

const r = reporter('check-literals');
const manifest = loadManifest();
const known = sourceQuantities(readSourceLines(manifest.sourcePath));
for (const p of PLAN) if (!known.has(p)) r.warn(`valor da lista do plano ausente da fonte: ${p} (a norma mudou? revisar guias)`);

const fmt = (set) => [...set].map((n) => (n ? `§${n}` : 'Preâmbulo')).join(', ');
let found = 0;
for (const f of editorialFiles()) {
  eachProseLine(f, (line, i) => {
    const text = line.replace(/`([^`]*)`/g, '$1').replace(/\]\([^)]*\)/g, ']'); // URLs não contam
    const hits = [...text.matchAll(QTY_RE)];
    if (!hits.length) return;
    const where = `${relative(SITE_DIR, f)}:${i + 1}`;
    const links = linkedSections(line, manifest);
    if (!links.any) {
      r.error(`${where}: valor normativo (${hits.map((m) => m[0]).join(', ')}) sem link para a seção da Especificação`);
      return;
    }
    for (const m of hits) {
      found++;
      const v = normQty(m[1], m[2]);
      const secs = known.get(v);
      if (!secs) { r.error(`${where}: valor "${m[0]}" não existe no PROTOCOLO.md (divergência da norma?)`); continue; }
      if (secs.has('')) continue; // valor também em trecho sem número (Preâmbulo): qualquer link § vale
      if (![...secs].some((n) => links.sections.has(n)))
        r.error(`${where}: valor "${m[0]}" aparece na fonte em ${fmt(secs)}, mas a linha linka ${links.sections.size ? fmt(links.sections) : 'só páginas sem seção numerada'} (link § da seção errada?)`);
    }
  });
}
r.finish(`${found} valor(es) normativo(s) em páginas editoriais, idênticos à fonte e com link para a seção onde aparecem (${known.size} valores conhecidos na fonte)`);
