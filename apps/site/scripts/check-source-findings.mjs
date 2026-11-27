// Avisos (NUNCA falham) sobre achados conhecidos da fonte (doc 02 §6).
// A correção é do dono no PROTOCOLO.md (D-07); o site não altera a norma.
import {loadManifest} from './lib/page-map.mjs';
import {readSourceLines} from './lib/split-core.mjs';

const src = readSourceLines(loadManifest().sourcePath);
const warns = [];
const warn = (m) => warns.push(m);

// A-01: `type` de erro com grafias mistas (hífen × underscore).
const types = new Map(); // slug → linhas
src.forEach((l, i) => {
  for (const m of l.matchAll(/problems\/([a-z0-9]+(?:[-_][a-z0-9]+)+)/g)) types.set(m[1], [...(types.get(m[1]) ?? []), i + 1]);
  const t = l.match(/^\|\s*`([a-z0-9]+(?:[-_][a-z0-9]+)+)`\s*\|\s*\d{3}\s*\|/); // tabela de erros: 2ª coluna = status HTTP
  if (t) types.set(t[1], [...(types.get(t[1]) ?? []), i + 1]);
});
const hy = [...types.keys()].filter((k) => k.includes('-'));
const us = [...types.keys()].filter((k) => k.includes('_'));
if (hy.length && us.length) warn(`A-01: tipos de erro com hífen (${hy.join(', ')}) e com underscore (${us.join(', ')})`);
for (const k of hy) {
  const twin = k.replace(/-/g, '_');
  if (types.has(twin)) warn(`A-01: mesmo erro em duas grafias: ${k} (L${types.get(k).join(',')}) × ${twin} (L${types.get(twin).join(',')})`);
}

// A-04: parágrafo com "(" sem fechar, seguido de linha em branco e item de lista que fecha ")".
for (let i = 2; i < src.length; i++) {
  if (!/^\s*[-*] /.test(src[i]) || src[i - 1].trim() !== '') continue;
  let j = i - 2;
  const para = [];
  while (j >= 0 && src[j].trim() !== '') para.unshift(src[j--]);
  const txt = para.join(' ');
  const open = (txt.match(/\(/g) ?? []).length - (txt.match(/\)/g) ?? []).length;
  const item = src[i].replace(/`[^`]*`/g, '');
  if (open > 0 && (item.match(/\)/g) ?? []).length > (item.match(/\(/g) ?? []).length)
    warn(`A-04: lista quebrada em L${j + 2}-${i + 1}: o item "${src[i].trim().slice(0, 40)}…" continua a frase anterior (parêntese aberto) e vira bullet solto`);
}

// A-05: grafia mista "Contra Partida" × "Contrapartida".
const cp = src.flatMap((l, i) => (/contra partida/i.test(l) ? [i + 1] : []));
const cj = src.flatMap((l, i) => (/contrapartida/i.test(l) ? [i + 1] : []));
if (cp.length && cj.length) warn(`A-05: "Contra Partida" (L${cp.join(',')}) e "Contrapartida" (L${cj.join(',')}) — D-08`);

// A-03: rótulo de versão do documento × "v1.0" no texto.
const docv = src.slice(0, 15).join(' ').match(/v\d+\.\d+/)?.[0];
const v10 = src.flatMap((l, i) => (/\bv1\.0\b/.test(l) ? [i + 1] : []));
if (docv && docv !== 'v1.0' && v10.length) warn(`A-03: documento ${docv}, mas "v1.0" em L${v10.join(',')} — D-02`);

for (const w of warns) console.warn(`[check-source-findings] AVISO: ${w}`);
console.log(`[check-source-findings] ok — ${warns.length} aviso(s) sobre a fonte (não bloqueiam o build)`);
