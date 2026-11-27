// Wrap (não eject) de DocItem/Metadata: o que crawlers e LLMs leem no <head> de cada
// página de documentação e da Especificação, além do title/description/canonical do tema.
// - <link rel="alternate" type="text/markdown">: aponta para o .md gêmeo (build-llms),
//   para um agente achar o Markdown da página sem passar pelo llms.txt;
// - JSON-LD TechArticle (título, descrição, URL, licença, idioma, .md como encoding);
// - JSON-LD BreadcrumbList da sidebar (as breadcrumbs visuais estão desligadas, mas o
//   dado estruturado continua útil para buscadores).
import React from 'react';
import Metadata from '@theme-original/DocItem/Metadata';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useBreadcrumbsStructuredData, useDoc, useSidebarBreadcrumbs} from '@docusaurus/plugin-content-docs/client';

export default function MetadataWrapper(props) {
  const {siteConfig} = useDocusaurusContext();
  const {metadata} = useDoc();
  const breadcrumbs = useBreadcrumbsStructuredData({breadcrumbs: useSidebarBreadcrumbs() ?? []});
  // trailingSlash: false — o canonical e o .md gêmeo não têm barra final, mas o permalink
  // da página raiz de cada aba ainda vem com ela (ex.: /adotantes/).
  const path = metadata.permalink.replace(/\/$/, '');
  const url = `${siteConfig.url}${path}`;
  const markdown = `${url}.md`;
  const article = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: metadata.title,
    description: metadata.description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'pt-BR',
    license: 'https://www.apache.org/licenses/LICENSE-2.0',
    isPartOf: {'@id': `${siteConfig.url}/#website`},
    publisher: {'@id': `${siteConfig.url}/#organization`},
    encoding: {'@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: markdown},
    ...(metadata.lastUpdatedAt ? {dateModified: new Date(metadata.lastUpdatedAt).toISOString()} : {}),
  };
  return (
    <>
      <Metadata {...props} />
      <Head>
        <link rel="alternate" type="text/markdown" href={markdown} title="Esta página em Markdown" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        {breadcrumbs.itemListElement.length > 0 && <script type="application/ld+json">{JSON.stringify(breadcrumbs)}</script>}
      </Head>
    </>
  );
}
