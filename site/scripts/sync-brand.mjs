// Sincroniza a marca no site (subetapa 2.1; doc 03 §4.1).
// - valida marca/tokens.css contra marca/tokens.json (mesmas variáveis, mesmos valores);
// - copia marca/tokens.css → src/css/tokens.css (byte a byte);
// - copia logos de marca/logo → static/img;
// - confere as fontes vendorizadas (static/fonts) contra os pacotes @fontsource.
// Os arquivos copiados NÃO são editados à mão (estão no .gitignore).
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {MARCA_DIR, cssVars, norm, readTokens} from './lib/brand.mjs';
import {reporter} from './lib/check-util.mjs';
import {FONTS} from './vendor-fonts.mjs';

const rep = reporter('sync-brand');
let errors = 0;
const r = {error: (m) => (errors++, rep.error(m)), finish: rep.finish};
const LOGOS = ['logo-horizontal.svg', 'logo-horizontal-negativo.svg', 'favicon.svg'];
// Fase 5 (Comunidade › Marca): galeria/download de TODOS os arquivos de marca/logo
// (MARCA.md §6.1) e dos tokens, em static/marca/; tokens.json também em src/data/
// para os componentes Paleta/EscalaTipografica (gerados dos tokens, sem hex no conteúdo).
export const MARCA_LOGOS = ['logo-horizontal.svg', 'logo-horizontal-negativo.svg', 'simbolo.svg', 'simbolo-negativo.svg', 'favicon.svg'];

const cssSrc = join(MARCA_DIR, 'tokens.css');
const css = cssVars(readFileSync(cssSrc, 'utf8'));
const json = readTokens();
for (const [k, v] of Object.entries(json)) {
  if (!(k in css)) r.error(`tokens.json tem ${k} mas tokens.css não`);
  else if (norm(css[k]) !== norm(v)) r.error(`divergência em ${k}: tokens.css "${css[k]}" ≠ tokens.json "${v}"`);
}
for (const k of Object.keys(css)) if (!(k in json)) r.error(`tokens.css tem ${k} mas tokens.json não`);

const fontsDir = join(SITE_DIR, 'static/fonts');
for (const f of FONTS) {
  for (const file of [f.woff2, f.license]) if (!existsSync(join(fontsDir, file))) r.error(`fonte não vendorizada: static/fonts/${file} (rode npm run vendor:fonts)`);
}

// Só copia se tudo bateu (nada é gravado em caso de erro).
if (!errors) {
  mkdirSync(join(SITE_DIR, 'src/css'), {recursive: true});
  copyFileSync(cssSrc, join(SITE_DIR, 'src/css/tokens.css'));
  mkdirSync(join(SITE_DIR, 'static/img'), {recursive: true});
  for (const l of LOGOS) copyFileSync(join(MARCA_DIR, 'logo', l), join(SITE_DIR, 'static/img', l));
  mkdirSync(join(SITE_DIR, 'static/marca/logo'), {recursive: true});
  for (const l of MARCA_LOGOS) copyFileSync(join(MARCA_DIR, 'logo', l), join(SITE_DIR, 'static/marca/logo', l));
  for (const t of ['tokens.json', 'tokens.css']) copyFileSync(join(MARCA_DIR, t), join(SITE_DIR, 'static/marca', t));
  mkdirSync(join(SITE_DIR, 'src/data'), {recursive: true});
  copyFileSync(join(MARCA_DIR, 'tokens.json'), join(SITE_DIR, 'src/data/marca-tokens.json'));
}
r.finish(`${Object.keys(json).length} tokens conferidos; tokens.css e ${LOGOS.length} logos copiados; ${MARCA_LOGOS.length} arquivos de marca/logo e tokens em static/marca/`);
