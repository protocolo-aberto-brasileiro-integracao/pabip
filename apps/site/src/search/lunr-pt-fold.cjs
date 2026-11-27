// Busca sem acento (Fase 5): envolve o lunr-languages/lunr.pt para que o stemmer
// pt rode sobre o termo SEM diacríticos, no índice (build, Node) e na consulta
// (navegador, worker da busca). "autenticacao" e "autenticação" viram o mesmo
// termo. O rótulo continua 'stemmer-pt', então o índice serializado carrega igual
// nos dois lados. Usado por src/plugins/search-fold.mjs (Node) e
// src/search/lunr-pt-client.cjs (substituto do módulo no bundle).
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

module.exports = function withFold(original) {
  return function lunrPtFolded(lunr) {
    original(lunr);
    const stem = lunr.pt.stemmer;
    const folded = function (token, i, tokens) {
      const t = token && typeof token.update === 'function' ? token.update((s) => fold(s)) : fold(String(token));
      return stem(t, i, tokens);
    };
    lunr.pt.stemmer = folded;
    // Sobrescreve o registro 'stemmer-pt' (o lunr avisa no console ao sobrescrever; silencia só isso).
    const warn = lunr.utils.warn;
    lunr.utils.warn = () => {};
    try {
      lunr.Pipeline.registerFunction(folded, 'stemmer-pt');
    } finally {
      lunr.utils.warn = warn;
    }
  };
};
module.exports.fold = fold;
