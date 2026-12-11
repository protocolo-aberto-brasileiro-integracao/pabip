// Redirecionamentos do site, numa lista só:
// - docusaurus.config.js usa SITE_REDIRECTS no @docusaurus/plugin-client-redirects
//   (página HTML com meta-refresh: funciona em qualquer servidor estático);
// - scripts/build-redirects.mjs grava build/_redirects, que o deploy (scripts/deploy-aws.sh) leva
//   à CloudFront Function, que aplica como 301 no servidor, antes de servir qualquer arquivo
//   (o que crawlers e LLMs veem).
import {existsSync, readFileSync} from 'node:fs';

// Versões congeladas da Especificação (scripts/snapshot-version.mjs): a mais recente é a Atual.
const versionsFile = new URL('./spec_versions.json', import.meta.url);
export const specSnapshots = existsSync(versionsFile) ? JSON.parse(readFileSync(versionsFile, 'utf8')) : [];
export const specAtual = specSnapshots[0] ?? null;
export const specAtualPath = specAtual ? `/especificacao/${specAtual}` : '/especificacao/rascunho';

/** Aliases com página no Docusaurus (client-redirects) e 301 no servidor. */
export const SITE_REDIRECTS = [
  // Alias da spec (doc 02 §2.2): → versão Atual; → Rascunho enquanto não houver Atual.
  {from: ['/especificacao', '/especificacao/latest'], to: specAtualPath},
  // Fase 5: a aba Comunidade não tem página raiz (como /community do MCP).
  {from: ['/comunidade'], to: '/comunidade/contribuir'},
];

/** Só no servidor: a raiz é uma página React (<Redirect>), não um alias do plugin. */
export const SERVER_ONLY_REDIRECTS = [
  {from: ['/'], to: '/docs/introducao'},
  // Namespace dos `type` do Problem Details (RFC 7807). As implementações de
  // referência e os gateways emitem `https://pabip.org.br/problems/<type>`;
  // o host resolve para o Catálogo de erros da versão Atual. Só no servidor
  // (301 de qualquer `<type>`), não um alias de página do plugin.
  {from: ['/problems', '/problems/*'], to: `${specAtualPath}/referencia/erros`},
];
