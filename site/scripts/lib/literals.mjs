// Grandezas normativas (valor + unidade) e a seção da fonte onde cada uma
// aparece. Usado por check-literals (3.1; reforçado na 3.2) e check-openapi.
import {docId, indexHeadings, sectionNumber, specPages} from './page-map.mjs';

// Unidades abreviadas e por extenso (singular/plural) → forma canônica.
const UNITS = [
  ['MB', /megabytes?|MB/], ['KB', /kilobytes?|quilobytes?|KB/],
  ['req/s', /req\/s|requisições\/s|requisições por segundo|requisição por segundo/],
  ['req/min', /req\/min|requisições\/min|requisições por minuto|requisição por minuto/],
  ['ms', /milissegundos?|ms/], ['s', /segundos?|s/], ['min', /minutos?|min/], ['h', /horas?|h/],
  ['dias', /dias?/], ['eventos', /eventos?/], ['retries', /retries|retry/], ['envios', /envios?/],
  ['dígitos', /dígitos?/], ['%', /%/], ['fps', /fps/], ['kbps', /kbps/], ['p', /p/],
];
// Números por extenso comuns (pt-BR). "um/uma" ficam de fora: "um evento",
// "uma hora" são artigos indefinidos na prosa, não grandezas normativas.
const WORDS = {dois: 2, duas: 2, 'três': 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, cem: 100, quinhentos: 500};
const NUM = String.raw`\d+(?:[.,]\d+)?|${Object.keys(WORDS).join('|')}`;
const UNIT_SRC = UNITS.map(([, re]) => re.source).join('|');
export const QTY_RE = new RegExp(String.raw`(?<![\p{L}\d.,])(${NUM})\s?(${UNIT_SRC})(?![\p{L}\d])`, 'giu');

export function normQty(v, u) {
  const n = WORDS[v.toLowerCase()] ?? v.replace(',', '.');
  const unit = UNITS.find(([, re]) => new RegExp(`^(?:${re.source})$`, "iu").test(u));
  return `${n} ${unit ? unit[0] : u}`;
}

/** Número da seção numerada vigente em cada linha ("" = trecho sem número). */
export function sectionOfLines(lines) {
  const heads = indexHeadings(lines);
  const stack = [];
  const secOfLine = new Array(lines.length).fill('');
  let k = 0;
  let current = '';
  for (let i = 0; i < lines.length; i++) {
    if (k < heads.length && heads[k].line === i) {
      const h = heads[k++];
      stack.length = h.level - 1;
      stack[h.level - 1] = sectionNumber(h.text);
      current = [...stack].reverse().find(Boolean) ?? '';
    }
    secOfLine[i] = current;
  }
  return secOfLine;
}

/** Valores por seção: Map<"10 s", Set<"6.1">> ("" = trecho sem número, ex. Preâmbulo). */
export function sourceQuantities(lines) {
  const secOfLine = sectionOfLines(lines);
  const known = new Map();
  lines.forEach((line, i) => {
    for (const m of line.matchAll(QTY_RE)) {
      const v = normQty(m[1], m[2]);
      if (!known.has(v)) known.set(v, new Set());
      known.get(v).add(secOfLine[i]);
    }
  });
  return known;
}

/** Seções (números) cobertas por cada link para a Especificação numa linha. */
export function linkedSections(line, manifest) {
  const pages = new Map(specPages(manifest).map((p) => [docId(p), p]));
  const out = new Set();
  let any = false;
  for (const m of line.matchAll(/\]\(([^)\s]*)\)/g)) {
    const href = m[1];
    const sm = href.match(/^\/especificacao\/[^/]+\/?([^#]*?)\/?(?:#(.*))?$/);
    if (!sm) continue;
    any = true;
    const [, path, hash] = sm;
    if (hash?.startsWith('sec-')) { out.add(hash.slice(4).replace(/-/g, '.')); continue; }
    const page = pages.get(path || 'index');
    for (const t of page?.sections ?? []) { const n = sectionNumber(t); if (n) out.add(n); }
  }
  return {any, sections: out};
}
