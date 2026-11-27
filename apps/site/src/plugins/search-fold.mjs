// Plugin local (Fase 5): busca sem acento para o @easyops-cn/docusaurus-search-local.
// - Node (geração do índice no postBuild do plugin de busca): pré-carrega
//   lunr-languages/lunr.pt no cache do require com o wrapper que dobra acentos.
// - Navegador: troca, no bundle, o require ABSOLUTO de lunr.pt gerado pelo plugin
//   de busca por src/search/lunr-pt-client.cjs (NormalModuleReplacementPlugin).
// Sem rede, sem patch em node_modules (sobrevive a `npm ci`).
import {createRequire} from 'node:module';
import {join} from 'node:path';

const require = createRequire(import.meta.url);
const withFold = require('../search/lunr-pt-fold.cjs');

const PT = require.resolve('lunr-languages/lunr.pt');
const original = require(PT);
if (!original.__pabipFold) {
  const wrapped = withFold(original);
  wrapped.__pabipFold = true;
  require.cache[PT].exports = wrapped;
}

export default function searchFold(context) {
  return {
    name: 'pabip-search-fold',
    configureWebpack(config, isServer, utils) {
      const bundler = utils?.currentBundler?.instance ?? require('webpack');
      return {
        plugins: [
          new bundler.NormalModuleReplacementPlugin(/^\/.*lunr-languages[\\/]lunr\.pt(\.js)?$/, join(context.siteDir, 'src/search/lunr-pt-client.cjs')),
        ],
      };
    },
  };
}
