// Paleta e escala tipográfica GERADAS de marca/tokens.json (copiado por sync-brand
// para src/data/). Nenhum valor de cor é escrito no conteúdo: MARCA.md é a fonte.
import React from 'react';
import tokens from '@site/src/data/marca-tokens.json';

export const COLOR_ROLES = {
  grafite: 'marca', 'verde-no': 'marca', 'verde-ativo': 'marca',
  'cinza-estrutura': 'apoio', nevoa: 'apoio', branco: 'apoio', 'ambar-atencao': 'apoio', 'vermelho-erro': 'apoio',
};

export function Paleta() {
  return (
    <ul className="pabip-paleta">
      {Object.entries(tokens.color).map(([name, hex]) => (
        <li key={name} className="pabip-paleta__item">
          <span className="pabip-paleta__swatch" style={{background: `var(--color-${name})`}} aria-hidden="true" />
          <code>{name}</code>
          <span className="pabip-paleta__hex">{hex}</span>
          <span className="pabip-paleta__papel">{COLOR_ROLES[name] === 'marca' ? 'Cor de marca' : 'Cor de apoio'}</span>
        </li>
      ))}
    </ul>
  );
}

export function EscalaTipografica() {
  return (
    <table tabIndex={0}>
        <thead>
          <tr><th>Token</th><th>Tamanho</th><th>Line-height</th></tr>
        </thead>
        <tbody>
          {Object.entries(tokens.fontSize).reverse().map(([k, v]) => (
            <tr key={k}><td><code>{k}</code></td><td>{v}</td><td>{tokens.lineHeight[k]}</td></tr>
          ))}
        </tbody>
    </table>
  );
}
