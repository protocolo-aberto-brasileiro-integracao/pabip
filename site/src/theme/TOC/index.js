// Wrap (não eject) de TOC — subetapa 2.2. Docusaurus fixado em 3.10.2.
// Título "Nesta página" e landmark próprio, como o "On this page" do MCP.
import React from 'react';
import TOC from '@theme-original/TOC';
import {translate} from '@docusaurus/Translate';

export default function TOCWrapper(props) {
  const title = translate({id: 'pabip.toc.title', message: 'Nesta página'});
  return (
    <nav className="pabip-toc" aria-label={title}>
      <p className="pabip-toc__title">{title}</p>
      <TOC {...props} />
    </nav>
  );
}
