// Leitura do manifesto page-map.yaml e indexação de cabeçalhos do PROTOCOLO.md.
// Usado por split-protocolo.mjs e por sidebars/spec.js (e pelos checks da 1.3).
import {readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import yaml from 'js-yaml';

export const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// Raiz do monorepo (apps/site → ../..): spec/ e marca/ moram lá.
export const REPO_ROOT = resolve(SITE_DIR, '..', '..');
export const MANIFEST_PATH = join(SITE_DIR, 'page-map.yaml');

// Fase 6: snapshots versionados da Especificação (scripts/snapshot-version.mjs).
// Cada versão congela, em spec_versioned_docs/version-<v>/_fonte/, a cópia exata
// do PROTOCOLO.md e do page-map.yaml usados (prova de origem: sha256 em origem.json).
export const SNAPSHOT_DOCS_DIR = join(SITE_DIR, 'spec_versioned_docs');
export const SNAPSHOT_FONTE = '_fonte';
export const snapshotDir = (v) => join(SNAPSHOT_DOCS_DIR, `version-${v}`);
/** Versão alvo dos checks: PABIP_SPEC_VERSION=v0.4 → snapshot; vazio → Rascunho (.generated). */
export const checkedVersion = () => process.env.PABIP_SPEC_VERSION || null;

export function loadManifest() {
  const v = checkedVersion();
  if (v) {
    const fonte = join(snapshotDir(v), SNAPSHOT_FONTE);
    const manifest = yaml.load(readFileSync(join(fonte, 'page-map.yaml'), 'utf8'));
    manifest.sourcePath = join(fonte, 'PROTOCOLO.md');
    manifest.snapshot = v;
    // Monorepo: swagger/ virou spec/openapi/ (e o site foi para apps/site). Snapshots anteriores congelaram o caminho
    // antigo no page-map de _fonte (protegido por sha256), então o remapeamento é em memória.
    for (const p of manifest.pages) {
      if (!p.openapi) continue;
      for (const k of ['file', 'html']) if (p.openapi[k]) p.openapi[k] = p.openapi[k].replace(/^\.\.\/swagger\//, '../../spec/openapi/');
    }
    return manifest;
  }
  const manifest = yaml.load(readFileSync(MANIFEST_PATH, 'utf8'));
  manifest.sourcePath = resolve(SITE_DIR, manifest.source);
  return manifest;
}

/** Páginas geradas na aba Especificação (out começa com spec/). */
export function specPages(manifest) {
  return manifest.pages.filter((p) => p.out.startsWith('spec/'));
}

/** Id de documento Docusaurus a partir de `out` (spec/eixo-1/escopos.md → eixo-1/escopos). */
export function docId(page) {
  return page.out.replace(/^spec\//, '').replace(/\.md$/, '');
}

/**
 * Indexa cabeçalhos ATX (# a ####) fora de blocos de código.
 * Retorna [{level, text, line (0-based), end (exclusivo)}]; `end` = início do
 * próximo cabeçalho (qualquer nível) ou fim do arquivo.
 */
export function indexHeadings(lines) {
  const heads = [];
  let fence = null;
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      return;
    }
    if (fence) return;
    const m = line.match(/^(#{1,4})\s+(.*?)\s*#*\s*$/);
    if (m) heads.push({level: m[1].length, text: m[2], line: i});
  });
  heads.forEach((h, k) => {
    h.end = k + 1 < heads.length ? heads[k + 1].line : lines.length;
  });
  return heads;
}

/** Número de seção de um cabeçalho ("3.4 Escopos" → "3.4"; "2. Perfis" → "2"). */
export function sectionNumber(text) {
  const m = text.match(/^(\d+(?:\.\d+)*)\.?\s/);
  return m ? m[1] : null;
}
