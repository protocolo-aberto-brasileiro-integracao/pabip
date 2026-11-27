// Wrap (não eject) de DocItem/Content — subetapas 2.2 e 2.3. Docusaurus fixado em 3.10.2.
// Eyebrow como o MCP (doc 01 §1.2): nome do grupo de topo da sidebar acima do H1.
// Páginas soltas na raiz da sidebar não têm eyebrow; subgrupos usam o grupo-pai.
// 2.3: badge "Normativo"/"Informativo" na mesma linha do eyebrow, controlado por
// `normative:` do front matter (spec: vem do manifesto page-map.yaml).
import React from 'react';
import Content from '@theme-original/DocItem/Content';
import {useDoc, useDocsSidebar} from '@docusaurus/plugin-content-docs/client';
import {Badge} from '@site/src/components';
import PageActions from '@site/src/components/PageActions';

function contains(item, permalink) {
  if (item.type === 'link') return item.href === permalink;
  if (item.type === 'category') return item.href === permalink || item.items.some((i) => contains(i, permalink));
  return false;
}

function useEyebrow() {
  const sidebar = useDocsSidebar();
  const {metadata} = useDoc();
  if (!sidebar) return null;
  const group = sidebar.items.find((i) => i.type === 'category' && contains(i, metadata.permalink));
  return group ? group.label : null;
}

export default function ContentWrapper(props) {
  const eyebrow = useEyebrow();
  const {frontMatter, metadata} = useDoc();
  const normative = typeof frontMatter.normative === 'boolean' ? frontMatter.normative : null;
  // Fase 4: bloco sr-only "Índice da documentação" (como o MCP, data-agent-docs-index)
  // e "Copiar página" (PageActions) no topo do conteúdo, na linha do eyebrow/badge.
  return (
    <>
      <div className="pabip-sr-only" data-agent-docs-index="">
        <p>
          Índice da documentação: a lista completa de páginas, em Markdown, está em <a href="/llms.txt">/llms.txt</a>. Cada página também
          existe em Markdown na mesma URL com o sufixo .md.
        </p>
      </div>
      <div className="pabip-doc-meta">
        {eyebrow && <p className="pabip-eyebrow">{eyebrow}</p>}
        {normative !== null && <Badge normative={normative} />}
        <PageActions permalink={metadata.permalink} />
      </div>
      {/* Fase 6: página `merge_title` (H1 escondido para não repetir o cabeçalho da seção). */}
      {frontMatter.merge_title === true && <h1 className="pabip-sr-only">{metadata.title}</h1>}
      <Content {...props} />
    </>
  );
}
