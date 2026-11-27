// URL do .md gêmeo de uma página (Fase 4; doc 03 §3): mesma URL + ".md".
// Rota com barra final (/adotantes/, /especificacao/rascunho/) perde a barra:
// /adotantes/ → /adotantes.md. Usado pelo build-llms (Node) e pelo PageActions (cliente).
export function mdUrlFor(permalink) {
  const p = permalink.replace(/\/+$/, '');
  return `${p || '/index'}.md`;
}
