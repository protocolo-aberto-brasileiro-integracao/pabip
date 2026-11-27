// Utilitários comuns dos checks (subetapa 1.3).
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {SITE_DIR, checkedVersion, snapshotDir} from './page-map.mjs';

export const GENERATED_DIR = join(SITE_DIR, '.generated');

export function reporter(name) {
  const errors = [];
  const warnings = [];
  return {
    error: (m) => errors.push(m),
    warn: (m) => warnings.push(m),
    finish(okMsg) {
      for (const w of warnings) console.warn(`[${name}] AVISO: ${w}`);
      if (errors.length) {
        for (const e of errors) console.error(`[${name}] ERRO: ${e}`);
        console.error(`[${name}] FALHOU (${errors.length} erro(s))`);
        process.exit(1);
      }
      console.log(`[${name}] ok — ${okMsg}${warnings.length ? ` (${warnings.length} aviso(s))` : ''}`);
    },
  };
}

/** Lê uma página gerada (`out` relativo a .generated/) ou null. */
export function readGenerated(out) {
  const f = specFile(out);
  return existsSync(f) ? readFileSync(f, 'utf8') : null;
}

/** Pasta das páginas da spec sob verificação: .generated/spec (Rascunho) ou o snapshot (Fase 6). */
export function specOutDir() {
  const v = checkedVersion();
  return v ? snapshotDir(v) : join(GENERATED_DIR, 'spec');
}
/** `out` do manifesto (spec/…) → arquivo no disco da versão sob verificação. */
export function specFile(out) {
  return join(specOutDir(), out.replace(/^spec\//, ''));
}
/** Rótulo para as mensagens dos checks. */
export const versionTag = () => (checkedVersion() ? ` [snapshot ${checkedVersion()}]` : '');
