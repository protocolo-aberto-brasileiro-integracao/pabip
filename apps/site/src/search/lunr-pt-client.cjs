// Substitui, no bundle do navegador, o require absoluto de lunr-languages/lunr.pt
// gerado pelo @easyops-cn/docusaurus-search-local (ver src/plugins/search-fold.mjs).
// O `?pabip-original` impede que a regra de substituição case de novo (sem laço).
const original = require('lunr-languages/lunr.pt.js?pabip-original');
module.exports = require('./lunr-pt-fold.cjs')(original);
