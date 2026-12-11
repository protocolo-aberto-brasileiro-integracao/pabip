// Imagem de compartilhamento (og:image / twitter:image), 1200×630, gerada com o logo, as
// fontes e as cores da marca (marca/tokens.json) pelo Chromium do Playwright.
// Rodar à mão ao mudar a marca ou o texto (npm run og-image); o PNG é versionado em
// static/img/og-pabip.png. Substitua pela arte da designer quando houver uma.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {SITE_DIR} from './lib/page-map.mjs';
import {MARCA_DIR} from './lib/brand.mjs';

const {color} = JSON.parse(readFileSync(join(MARCA_DIR, 'tokens.json'), 'utf8'));
const logo = readFileSync(join(MARCA_DIR, 'logo', 'logo-horizontal-negativo.svg'), 'utf8');
const font = (f) => `data:font/woff2;base64,${readFileSync(join(SITE_DIR, 'static/fonts', f)).toString('base64')}`;

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:'Space Grotesk';font-weight:700;src:url(${font('space-grotesk-latin-700-normal.woff2')}) format('woff2')}
@font-face{font-family:'Poppins';font-weight:300;src:url(${font('poppins-latin-300-normal.woff2')}) format('woff2')}
html,body{margin:0;width:1200px;height:630px;background:${color.grafite};color:${color.branco}}
main{box-sizing:border-box;width:100%;height:100%;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.logo svg{height:88px;width:auto;display:block}
h1{font-family:'Space Grotesk';font-weight:700;font-size:54px;line-height:1.12;margin:0;max-width:980px;letter-spacing:-0.01em}
p{font-family:'Poppins';font-weight:300;font-size:28px;margin:0;color:${color.branco}}
.bar{display:flex;justify-content:space-between;align-items:center}
.url{font-family:'Space Grotesk';font-weight:700;font-size:28px;color:${color['verde-ativo']}}
</style></head><body><main>
<div class="logo">${logo}</div>
<h1>Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública</h1>
<div class="bar"><p>Especificação aberta · Apache-2.0</p><span class="url">pabip.org.br</span></div>
</main></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1});
await page.setContent(html, {waitUntil: 'load'});
await page.evaluate(() => document.fonts.ready);
const out = join(SITE_DIR, 'static/img/og-pabip.png');
await page.screenshot({path: out, type: 'png'});
await browser.close();
console.log(`og-image: ok — ${out}`);
