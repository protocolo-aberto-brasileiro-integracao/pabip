// Tema do Mermaid só com cores da marca (subetapa 2.2; doc 03 §4.1 "sem azul").
// O Docusaurus passa as mesmas `options` aos dois temas; por isso:
// - themeVariables (tema 'base') dão a paleta clara, lida de marca/tokens.json;
// - themeCSS sobrepõe as cores principais com var(--pabip-mermaid-*), que
//   layout.css redefine no tema escuro (grafite/branco/verde-ativo).
// Todas as variáveis que o Mermaid derivaria por rotação de matiz (e que podem
// cair em azul/roxo) são fixadas explicitamente.
import {readFileSync} from 'node:fs';

const {color: c, font} = JSON.parse(readFileSync(new URL('../../../../marca/tokens.json', import.meta.url), 'utf8'));

export const mermaidThemeVariables = {
  darkMode: false,
  background: c.branco,
  fontFamily: font.sans,
  fontSize: '14px',
  primaryColor: c.nevoa,
  primaryTextColor: c.grafite,
  primaryBorderColor: c['verde-no'],
  secondaryColor: c.branco,
  secondaryTextColor: c.grafite,
  secondaryBorderColor: c['verde-no'],
  tertiaryColor: c.nevoa,
  tertiaryTextColor: c.grafite,
  tertiaryBorderColor: c['cinza-estrutura'],
  lineColor: c.grafite,
  textColor: c.grafite,
  mainBkg: c.nevoa,
  nodeBorder: c['verde-no'],
  clusterBkg: c.branco,
  clusterBorder: c['cinza-estrutura'],
  titleColor: c.grafite,
  edgeLabelBackground: c.branco,
  noteBkgColor: c.nevoa,
  noteTextColor: c.grafite,
  noteBorderColor: c['ambar-atencao'],
  actorBkg: c.nevoa,
  actorBorder: c['verde-no'],
  actorTextColor: c.grafite,
  actorLineColor: c['cinza-estrutura'],
  signalColor: c.grafite,
  signalTextColor: c.grafite,
  labelBoxBkgColor: c.nevoa,
  labelBoxBorderColor: c['verde-no'],
  labelTextColor: c.grafite,
  loopTextColor: c.grafite,
  activationBkgColor: c.nevoa,
  activationBorderColor: c['verde-no'],
  sequenceNumberColor: c.branco,
  errorBkgColor: c['vermelho-erro'],
  errorTextColor: c.branco,
};

// Sem cor literal: só variáveis definidas em src/css/layout.css.
export const mermaidThemeCSS = `
  .node rect, .node circle, .node ellipse, .node polygon, .node path,
  .actor, rect.actor, .labelBox, .activation0, .activation1, .activation2, .cluster rect {
    fill: var(--pabip-mermaid-fill) !important; stroke: var(--pabip-mermaid-stroke) !important;
  }
  .nodeLabel, .label, .label text, text.actor, text.actor > tspan, .messageText, .labelText, .loopText, .loopText > tspan,
  .noteText, .noteText > tspan, .edgeLabel, .edgeLabel p, .cluster-label, span {
    fill: var(--pabip-mermaid-text) !important; color: var(--pabip-mermaid-text) !important;
  }
  .note { fill: var(--pabip-mermaid-fill) !important; }
  .edgeLabel, .edgeLabel rect, .labelBkg { background-color: transparent !important; fill: transparent !important; }
  /* Fundo do texto do rótulo de aresta = fundo da página (no escuro, o edgeLabelBackground branco escondia o texto). */
  .edgeLabel p { background-color: var(--pabip-mermaid-label-bg) !important; }
  .flowchart-link, .messageLine0, .messageLine1, .actor-line, .relation, .transition, line.loopLine {
    stroke: var(--pabip-mermaid-line) !important;
  }
  .arrowheadPath, marker path, #arrowhead path, .marker, .marker.cross {
    fill: var(--pabip-mermaid-line) !important; stroke: var(--pabip-mermaid-line) !important;
  }
`;
