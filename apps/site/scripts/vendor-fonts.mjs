// Vendoriza as fontes da marca (subetapa 2.1; doc 03 §4.2): copia, dos pacotes
// @fontsource (versões fixadas no package.json), só o subset latin dos pesos usados
// e o arquivo de licença (LICENSE do pacote = SIL OFL 1.1) para static/fonts/.
// Rodar à mão (npm run vendor:fonts) ao trocar de versão; o resultado é versionado.
import {copyFileSync, mkdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {SITE_DIR} from './lib/page-map.mjs';

export const FONTS = [
  {pkg: 'space-grotesk', weight: 700},
  {pkg: 'poppins', weight: 300},
  {pkg: 'poppins', weight: 600}, // exceção P-4 (strong)
  {pkg: 'ibm-plex-mono', weight: 400},
].map((f) => ({...f, woff2: `${f.pkg}-latin-${f.weight}-normal.woff2`, license: `${f.pkg}-OFL.txt`}));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = join(SITE_DIR, 'static/fonts');
  mkdirSync(out, {recursive: true});
  for (const f of FONTS) {
    const base = join(SITE_DIR, 'node_modules/@fontsource', f.pkg);
    const lic = readFileSync(join(base, 'LICENSE'), 'utf8');
    if (!lic.includes('SIL Open Font License, Version 1.1')) throw new Error(`${f.pkg}: LICENSE não é OFL 1.1`);
    copyFileSync(join(base, 'files', f.woff2), join(out, f.woff2));
    copyFileSync(join(base, 'LICENSE'), join(out, f.license));
    console.log(`[vendor-fonts] ${f.pkg} ${f.weight} (v${JSON.parse(readFileSync(join(base, 'package.json'), 'utf8')).version})`);
  }
}
