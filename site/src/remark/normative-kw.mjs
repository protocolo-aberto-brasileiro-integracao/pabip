// Realça o vocabulário normativo (PROTOCOLO.md §1.1 e variantes, achado A-07)
// como <span class="kw">…</span>. Só atua em nós de texto: código (inline ou
// em bloco) não é tocado. Usado apenas na instância `spec`.
// O regex é compartilhado com scripts/check-normative.mjs.
import {KW_REGEX as KW} from '../../scripts/lib/normative.mjs';

function split(node) {
  const value = node.value;
  const out = [];
  let last = 0;
  for (const m of value.matchAll(KW)) {
    if (m.index > last) out.push({type: 'text', value: value.slice(last, m.index)});
    out.push({
      type: 'kwSpan',
      data: {hName: 'span', hProperties: {className: ['kw']}},
      children: [{type: 'text', value: m[0]}],
    });
    last = m.index + m[0].length;
  }
  if (!out.length) return null;
  if (last < value.length) out.push({type: 'text', value: value.slice(last)});
  return out;
}

function walk(node) {
  if (!node.children) return;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text') {
      const parts = split(child);
      if (parts) {
        next.push(...parts);
        continue;
      }
    } else {
      walk(child);
    }
    next.push(child);
  }
  node.children = next;
}

export default function remarkNormativeKw() {
  return (tree) => walk(tree);
}
