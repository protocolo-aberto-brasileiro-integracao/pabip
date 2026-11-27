// Utilitários de marca (subetapa 2.1): leitura de tokens e contraste WCAG.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR} from './page-map.mjs';

export const ROOT_DIR = join(SITE_DIR, '..', '..');
export const MARCA_DIR = join(ROOT_DIR, 'marca');

/** tokens.json → mapa { '--color-grafite': '#0F1412', ... } */
export function tokensFromJson(json) {
  const prefix = {color: 'color', font: 'font', fontWeight: 'font-weight', fontSize: 'font-size', lineHeight: 'line-height', radius: 'radius', space: 'space'};
  const out = {};
  for (const [group, vals] of Object.entries(json)) {
    if (group.startsWith('$')) continue;
    if (!prefix[group]) throw new Error(`grupo desconhecido em tokens.json: ${group}`);
    for (const [k, v] of Object.entries(vals)) out[`--${prefix[group]}-${k}`] = String(v);
  }
  return out;
}

/** Declarações de variáveis CSS de um bloco de texto → { '--x': 'valor' } */
export function cssVars(text) {
  const out = {};
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

export const norm = (v) => v.replace(/\s+/g, ' ').trim().toLowerCase();

export function readTokens() {
  return tokensFromJson(JSON.parse(readFileSync(join(MARCA_DIR, 'tokens.json'), 'utf8')));
}

function lum(hex) {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const BLUE_NAMES = {blue: [0, 0, 255], navy: [0, 0, 128], darkblue: [0, 0, 139], mediumblue: [0, 0, 205], royalblue: [65, 105, 225], dodgerblue: [30, 144, 255], cornflowerblue: [100, 149, 237], steelblue: [70, 130, 180], deepskyblue: [0, 191, 255], skyblue: [135, 206, 235], lightskyblue: [135, 206, 250], lightblue: [173, 216, 230], midnightblue: [25, 25, 112], slateblue: [106, 90, 205], darkslateblue: [72, 61, 139], mediumslateblue: [123, 104, 238], cadetblue: [95, 158, 160], powderblue: [176, 224, 230]};
export const BLUE_NAME_RE = new RegExp(`(?<=[:\\s,("'=])(?:${Object.keys(BLUE_NAMES).join('|')})(?=[\\s;,)!}"'])`, 'gi');

/** Hex/rgb/hsl/nome azul → [r,g,b] ou null. */
export function parseColor(s) {
  let m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('');
    else if (h.length === 6 || h.length === 8) h = h.slice(0, 6);
    else return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (m) return [+m[1], +m[2], +m[3]];
  // Revisão 2.1: hsl()/hsla() e nomes de cor azuis também contam.
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i);
  if (m) {
    const [h, sat, l] = [+m[1] % 360, +m[2] / 100, +m[3] / 100];
    const f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return [f(0), f(8), f(4)];
  }
  return BLUE_NAMES[s.toLowerCase()] || null;
}

/** "Azul": matiz entre 190° e 260° com saturação HSL ≥ 0,25 (exclui cinzas frios como #5B6472). */
export function isBlue([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max === min) return false;
  const l = (max + min) / 510;
  const d = (max - min) / 255;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / (max - min)) % 6;
  else if (max === g) h = (b - r) / (max - min) + 2;
  else h = (r - g) / (max - min) + 4;
  h = (h * 60 + 360) % 360;
  return h >= 190 && h <= 260 && s >= 0.25;
}
