// Vocabulário normativo (PROTOCOLO.md §1.1 + variantes do achado A-07).
// Fonte única do regex: usado pelo plugin remark (realce .kw) e pelo check-normative.
export const NORMATIVE_FORMS = [
  'DEVE', 'DEVEM', 'NÃO DEVE', 'NÃO DEVEM', 'DEVERIA', 'DEVERIAM',
  'NÃO DEVERIA', 'NÃO DEVERIAM', 'PODE', 'PODEM', 'NUNCA DEVE',
];
/** Formas definidas em §1.1; as demais geram aviso (A-07). */
export const DEFINED_FORMS = ['DEVE', 'NÃO DEVE', 'DEVERIA', 'NÃO DEVERIA', 'PODE'];

const alternation = [...NORMATIVE_FORMS].sort((a, b) => b.length - a.length).join('|');
/** Borda de palavra Unicode (`\b` do JS não entende `Ã`). */
export const KW_REGEX = new RegExp(`(?<![\\p{L}\\p{N}_])(${alternation})(?![\\p{L}\\p{N}_])`, 'gu');

export function countNormative(text) {
  const counts = Object.fromEntries(NORMATIVE_FORMS.map((f) => [f, 0]));
  for (const m of text.matchAll(KW_REGEX)) counts[m[1]]++;
  return counts;
}
export const addCounts = (a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + b[k]]));
export const fmtCounts = (c) => Object.entries(c).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ') || '(nenhuma)';
