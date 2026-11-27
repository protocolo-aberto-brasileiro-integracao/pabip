// Catálogo de erros derivado do PROTOCOLO.md (subetapa 3.2; doc 03 §2.4 e §4.3;
// doc 02 §4.2 "Catálogo de erros"; achado A-01). Função pura: linhas da fonte →
// entradas unidas por `type` LITERAL (a grafia da fonte é preservada; hífen e
// underscore NÃO são fundidos — isso seria decidir A-01 no lugar do dono).
//
// Fontes de cada entrada:
//  - linhas de tabela `| \`type\` | NNN | quando |` (taxonomias de §3.2 e §6.1);
//  - toda URL `…/problems/<type>` (prosa, listas e o exemplo JSON de §1.4).
// HTTP: coluna da tabela; senão o status (4xx/5xx) do mesmo parágrafo, ou do
// parágrafo anterior (ex.: "**404 normativo, dois `type` distintos.**").
// Quando: célula da tabela; item de lista "— texto"; senão a frase que cita o
// type, só se não tiver vocabulário normativo (o catálogo é informativo e não
// pode alterar a contagem do check-normative); senão o rótulo em negrito do
// parágrafo ("Rate limit").
import {indexHeadings, sectionNumber} from './page-map.mjs';
import {countNormative} from './normative.mjs';

const TYPE = '[a-z0-9]+(?:[-_][a-z0-9]+)+';
const TABLE_ROW = new RegExp(String.raw`^\|\s*\`(${TYPE})\`\s*\|\s*(\d{3})\s*\|\s*(.*?)\s*\|\s*$`);
const URL_RE = new RegExp(String.raw`https:\/\/protocolo-nacional\.dev\/problems\/(${TYPE})`, 'g');
const HTTP_RE = /(?<![\d.\w-])([45]\d\d)(?![\d.\w])/g;

const hasNormative = (t) => Object.values(countNormative(t)).some(Boolean);
const clean = (t) => t.replace(/\s+/g, ' ').trim();

/** @returns {{entries: Array<{type, http: Set, refs: Array<{section, line, quando}>}>, sections: Map}} */
export function deriveErrors(lines) {
  const heads = indexHeadings(lines);
  // seção numerada vigente e cerca de código por linha
  const sec = [];
  const inFence = [];
  let stack = [];
  let fence = null;
  let k = 0;
  const titles = new Map();
  for (let i = 0; i < lines.length; i++) {
    if (k < heads.length && heads[k].line === i) {
      const h = heads[k++];
      stack = stack.slice(0, h.level - 1);
      stack[h.level - 1] = sectionNumber(h.text);
      if (sectionNumber(h.text)) titles.set(sectionNumber(h.text), h.text);
    }
    const f = lines[i].match(/^\s*(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1][0]; else if (f[1][0] === fence) fence = null; }
    inFence[i] = Boolean(fence) || Boolean(f);
    sec[i] = [...stack].reverse().find(Boolean) ?? '';
  }
  const isBreak = (i) => lines[i].trim() === '' || /^#{1,6} /.test(lines[i]);
  const blockOf = (i) => {
    let a = i, b = i;
    while (a > 0 && !isBreak(a - 1)) a--;
    while (b < lines.length - 1 && !isBreak(b + 1)) b++;
    return [a, b];
  };
  const statusNear = (i, type) => {
    let [a, b] = blockOf(i);
    for (let tries = 0; tries < 2 && a >= 0; tries++) {
      const text = lines.slice(a, b + 1).join('\n').replace(new RegExp(type, 'g'), '');
      const codes = [...new Set([...text.matchAll(HTTP_RE)].map((m) => m[1]))];
      if (codes.length === 1) return codes[0];
      const json = text.match(/"status":\s*(\d{3})/);
      if (json) return json[1];
      // parágrafo anterior
      let p = a - 1;
      while (p >= 0 && lines[p].trim() === '') p--;
      if (p < 0 || /^#{1,6} /.test(lines[p])) break;
      [a, b] = blockOf(p);
    }
    return null;
  };
  const quandoNear = (i, type) => {
    if (inFence[i]) return 'Exemplo do formato Problem Details.';
    const [a, b] = blockOf(i);
    const line = lines[i];
    if (/^\s*- /.test(line)) {
      // item de lista: texto após "—", até o próximo item
      let j = i;
      const item = [line];
      while (j + 1 <= b && !/^\s*- /.test(lines[j + 1])) item.push(lines[++j]);
      const m = clean(item.join(' ')).match(/—\s*(.*)$/);
      if (m && !hasNormative(m[1])) return m[1];
    }
    const para = clean(lines.slice(a, b + 1).join(' '));
    const lead = para.match(/^\*\*([^*]+?)\.?\*\*/)?.[1] ?? null;
    if (lead) return `${lead} (ver a seção).`;
    const strip = (s) => s.replace(new RegExp(String.raw`(?:\`type\`\s+)?\`https:\/\/protocolo-nacional\.dev\/problems\/${type}\``, 'g'), 'este `type`');
    if (para.length <= 220 && !hasNormative(para)) return strip(para);
    const sentence = para.split(/(?<=\.)\s+(?=[A-Z*`])/).find((s) => s.includes(`problems/${type}`));
    if (sentence && !hasNormative(sentence)) return strip(sentence);
    return 'Ver a seção.';
  };

  const byType = new Map();
  const add = (type, http, section, line, quando) => {
    if (!byType.has(type)) byType.set(type, {type, http: new Set(), refs: []});
    const e = byType.get(type);
    if (http) e.http.add(http);
    e.refs.push({section, line: line + 1, quando, http});
  };
  lines.forEach((line, i) => {
    const t = !inFence[i] && line.match(TABLE_ROW);
    if (t) add(t[1], t[2], sec[i], i, clean(t[3]));
    for (const m of line.matchAll(URL_RE)) add(m[1], statusNear(i, m[1]), sec[i], i, quandoNear(i, m[1]));
  });
  const entries = [...byType.values()].sort((x, y) => x.type.localeCompare(y.type));
  return {entries, titles};
}

/** Avisos A-01: grafias mistas e o mesmo erro nas duas grafias. */
export function mixedSpellings(entries) {
  const types = entries.map((e) => e.type);
  const hy = types.filter((t) => t.includes('-'));
  const us = types.filter((t) => t.includes('_'));
  const twins = hy.filter((t) => types.includes(t.replace(/-/g, '_'))).map((t) => [t, t.replace(/-/g, '_')]);
  return {hy, us, twins};
}

/**
 * Corpo Markdown da página /especificacao/rascunho/referencia/erros.
 * @param linkTo (sectionNumber) → href relativo para a página dona da seção
 */
export function errorsMarkdown(lines, linkTo) {
  const {entries, titles} = deriveErrors(lines);
  const {hy, us, twins} = mixedSpellings(entries);
  const esc = (s) => s.replace(/\|/g, '\\|');
  const secLink = (n) => `[${titles.get(n) ?? n}](${linkTo(n)})`;
  const out = [];
  out.push(
    'Catálogo **gerado** a partir do PROTOCOLO.md (script `derive-errors`): reúne cada `type` de erro citado na especificação, com o status HTTP, quando ocorre e a seção dona. Não edite esta página; em caso de dúvida, vale o texto da seção linkada.',
    '',
    `Todos os \`type\` ficam sob \`https://protocolo-nacional.dev/problems/\` e seguem o formato Problem Details descrito em ${secLink('1.4')}. Cada linha une todas as citações do mesmo \`type\`, na grafia literal da fonte.`,
    '',
    `| \`type\` | HTTP | Quando | Seção dona |`,
    '| --- | --- | --- | --- |',
  );
  for (const e of entries) {
    const secs = [...new Set(e.refs.map((r) => r.section).filter(Boolean))];
    const quando = [];
    const seen = new Set();
    for (const r of e.refs) {
      const q = `${r.section ? `§${r.section}: ` : ''}${r.quando}`;
      if (!seen.has(q)) { seen.add(q); quando.push(q); }
    }
    out.push(`| \`${e.type}\` | ${[...e.http].sort().join(', ') || '—'} | ${esc(quando.join(' · '))} | ${secs.map(secLink).join(' · ')} |`);
  }
  out.push('', `${entries.length} tipos de erro, ${entries.reduce((n, e) => n + e.refs.length, 0)} citações na fonte.`);
  if (hy.length && us.length) {
    out.push(
      '',
      ':::warning[Grafias mistas na fonte (achado A-01)]',
      '',
      `A especificação usa \`type\` com hífen (${hy.map((t) => `\`${t}\``).join(', ')}) e com underscore (${us.map((t) => `\`${t}\``).join(', ')}).`,
      ...(twins.length ? ['', `O mesmo erro aparece nas duas grafias: ${twins.map(([a, b]) => `\`${a}\` × \`${b}\``).join('; ')}. O catálogo preserva as duas como estão na fonte; a padronização é decisão do dono do protocolo (D-07).`] : []),
      '',
      ':::',
    );
  }
  return out.join('\n');
}
