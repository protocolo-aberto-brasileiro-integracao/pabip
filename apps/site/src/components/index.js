// Componentes de conteúdo no estilo do MCP (subetapa 2.3; doc 01 §3; doc 03 §4.3).
// Registrados para os .mdx em src/theme/MDXComponents.js. Estilos: src/css/components.css.
import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Tabs from '@theme/Tabs';
import Icon from './Icon';

export {Icon};

/** Grade de cards de saída (2 colunas; 3 com cols={3} em telas largas). */
export function Cards({cols = 2, children}) {
  return <div className={`pabip-cards pabip-cards--${cols === 3 ? 3 : 2}`}>{children}</div>;
}

/** Card inteiro clicável: o próprio card é o link (um só alvo de foco). */
export function Card({title, icon, href, children}) {
  return (
    <Link className="pabip-card" to={href}>
      {icon && <Icon name={icon} size={22} className="pabip-card__icon" />}
      <span className="pabip-card__title">{title}</span>
      {children && <span className="pabip-card__body">{children}</span>}
    </Link>
  );
}

/** Lista numerada com linha conectora. Use <Step title="…"> como filhos. */
export function Steps({children}) {
  return <ol className="pabip-steps">{children}</ol>;
}

export function Step({title, children}) {
  return (
    <li className="pabip-step">
      {title && <p className="pabip-step__title">{title}</p>}
      <div className="pabip-step__body">{children}</div>
    </li>
  );
}

/** Selo de natureza da página: "Normativo" ou "Informativo". */
export function Badge({normative}) {
  const label = normative ? 'Normativo' : 'Informativo';
  return (
    <span className={`pabip-badge pabip-badge--${normative ? 'normativo' : 'informativo'}`} title={normative ? 'Texto da norma (Especificação)' : 'Texto explicativo; não cria norma'}>
      {label}
    </span>
  );
}

/** Accordion: <details>/<summary> nativo (teclado e leitor de tela de graça). */
export function Accordion({title, open = false, children}) {
  return (
    <details className="pabip-accordion" open={open}>
      <summary className="pabip-accordion__summary">
        <Icon name="chevron" size={18} className="pabip-accordion__chevron" />
        <span>{title}</span>
      </summary>
      <div className="pabip-accordion__body">{children}</div>
    </details>
  );
}

export function AccordionGroup({children}) {
  return <div className="pabip-accordion-group">{children}</div>;
}

/** Botão-link. P-6 (provisório): primário grafite/branco no claro, verde-ativo/grafite no escuro. */
export function Button({href, variant = 'primary', icon, children}) {
  return (
    <Link className={`pabip-button pabip-button--${variant === 'secondary' ? 'secondary' : 'primary'}`} to={href}>
      <span>{children}</span>
      {icon && <Icon name={icon} size={18} />}
    </Link>
  );
}

/** Code group: <Tabs groupId="lang"> com abas compactas sobre o bloco (persistente). */
export function CodeGroup({groupId = 'lang', children, ...rest}) {
  return (
    <div className="pabip-code-group">
      <Tabs groupId={groupId} {...rest}>
        {children}
      </Tabs>
    </div>
  );
}

/**
 * Swagger UI embutido (3.2; doc 03 §4.4): iframe do html autocontido copiado
 * para /api/ pelo build-api + download do .yaml publicado (servers neutros).
 */
export function ApiEmbed({html, yaml, title}) {
  const src = useBaseUrl(`/api/${html}`);
  const file = useBaseUrl(`/api/${yaml}`);
  return (
    <div className="pabip-api-embed">
      <div className="pabip-api-embed__actions">
        <a className="pabip-button pabip-button--primary" href={file} download>
          <span>Baixar OpenAPI (.yaml)</span>
        </a>
        <a className="pabip-button pabip-button--secondary" href={src} target="_blank" rel="noopener">
          <span>Abrir em tela cheia</span>
        </a>
      </div>
      <iframe className="pabip-api-embed__frame" src={src} title={title} loading="lazy" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fase 5 (Adotantes / Comunidade › Marca). Só tokens; nenhum desenho fora de MARCA.md.

/**
 * Selo de conformidade por perfil (MARCA.md §8.1) ou de signatário (§8.2), na forma
 * do esboço do MARCA.md: "⌁ PABIP · Compatível" + perfil em mono, fundo verde-no,
 * texto branco. A arte final dos selos ainda não foi entregue pela designer.
 */
export function Selo({perfil, tipo = 'perfil'}) {
  const signatario = tipo === 'signatario';
  return (
    <span className={`pabip-selo${signatario ? ' pabip-selo--signatario' : ''}`}>
      <span className="pabip-selo__linha">
        <span className="pabip-selo__marca" aria-hidden="true">⌁</span>
        <span>{signatario ? 'Signatário do PABIP' : 'PABIP · Compatível'}</span>
      </span>
      {!signatario && perfil && <code className="pabip-selo__perfil">{perfil}</code>}
    </span>
  );
}

export function Selos({children}) {
  return <div className="pabip-selos">{children}</div>;
}

/** Variações do logo (MARCA.md §6.1); os arquivos são copiados de marca/logo por sync-brand. */
export const LOGOS = [
  {file: 'logo-horizontal.svg', label: 'Símbolo + wordmark, para fundo claro', fundo: 'claro'},
  {file: 'logo-horizontal-negativo.svg', label: 'Símbolo + wordmark, para fundo escuro (grafite)', fundo: 'escuro'},
  {file: 'simbolo.svg', label: 'Símbolo isolado, fundo transparente', fundo: 'claro'},
  {file: 'simbolo-negativo.svg', label: 'Símbolo sobre grafite (quadrado, com margem de proteção)', fundo: 'escuro'},
  {file: 'favicon.svg', label: 'Favicon / app icon (símbolo sobre grafite)', fundo: 'claro'},
];

export function LogoGallery() {
  return (
    <ul className="pabip-logos">
      {LOGOS.map((l) => (
        <LogoItem key={l.file} {...l} />
      ))}
    </ul>
  );
}

function LogoItem({file, label, fundo}) {
  const src = useBaseUrl(`/marca/logo/${file}`);
  return (
    <li className="pabip-logo">
      <div className={`pabip-logo__preview pabip-logo__preview--${fundo}`}>
        <img src={src} alt={`Logo do PABIP: ${label.toLowerCase()}`} loading="lazy" />
      </div>
      <p className="pabip-logo__label">{label}</p>
      <a className="pabip-button pabip-button--secondary" href={src} download={file}>
        <span>Baixar <code>{file}</code></span>
      </a>
    </li>
  );
}
