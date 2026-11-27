// Fase 6 (doc 03 §7): versão para impressão da Especificação — todas as páginas em
// uma, sem navegação (navbar/sidebar/rodapé ocultos por CSS nesta rota), com
// @media print em src/css/print.css. Substitui o protocolo.html legado.
// A página que usa este componente é gerada pelo split
// (src/pages/especificacao/<versão>/imprimir.js).
import React, {useEffect} from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import MDXContent from '@theme/MDXContent';
import useBaseUrl from '@docusaurus/useBaseUrl';
import ThemedImage from '@theme/ThemedImage';

const LABEL = {rascunho: 'Rascunho (v0.4)'};

export default function PrintSpec({pages, version}) {
  const base = `/especificacao/${version}/`;
  const logo = {light: useBaseUrl('/img/logo-horizontal.svg'), dark: useBaseUrl('/img/logo-horizontal-negativo.svg')};
  // Papel é sempre claro: no tema escuro, troca para o claro só durante a impressão.
  useEffect(() => {
    const html = document.documentElement;
    let saved = null;
    const before = () => { saved = html.getAttribute('data-theme'); html.setAttribute('data-theme', 'light'); };
    const after = () => { if (saved) html.setAttribute('data-theme', saved); };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
  // Links entre páginas da spec viram âncoras internas deste documento.
  useEffect(() => {
    const ids = new Set(pages.map((p) => p.id));
    for (const a of document.querySelectorAll('.pabip-print a[href^="/especificacao/"]')) {
      const url = new URL(a.getAttribute('href'), window.location.origin);
      if (!url.pathname.startsWith(base)) continue;
      const id = url.pathname.slice(base.length).replace(/\/$/, '') || 'index';
      if (!ids.has(id)) continue;
      a.setAttribute('href', url.hash || `#pg-${id.replace(/\//g, '-')}`);
    }
  }, [pages, base]);
  const label = LABEL[version] ?? version;
  return (
    <Layout title={`Especificação ${label} · versão para impressão`} description="Todas as páginas da Especificação do PABIP em um só documento, para impressão ou PDF." noFooter>
      <Head>
        <html className="pabip-print-route" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className="pabip-print">
        <header className="pabip-print__cover">
          <ThemedImage sources={logo} alt="PABIP" className="pabip-print__logo" width="200" height="48" />
          <h1>Especificação do PABIP</h1>
          <p className="pabip-print__meta">
            Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública · {label}
          </p>
          <p className="pabip-print__meta">
            Versão para impressão, gerada a partir do PROTOCOLO.md (fonte da verdade). Texto normativo em português do Brasil.
          </p>
          <p className="pabip-print__actions">
            <button type="button" className="button button--primary" onClick={() => window.print()}>
              Imprimir ou salvar em PDF
            </button>{' '}
            <a className="button button--secondary" href={base}>
              Voltar para a Especificação
            </a>
          </p>
          <nav aria-label="Sumário" className="pabip-print__toc">
            <h2>Sumário</h2>
            <ol>
              {pages.map((p) => (
                <li key={p.id}>
                  <a href={`#pg-${p.id.replace(/\//g, '-')}`}>{p.group ? `${p.group} · ${p.title}` : p.title}</a>
                </li>
              ))}
            </ol>
          </nav>
        </header>
        {pages.map(({id, group, Content}) => (
          <article key={id} id={`pg-${id.replace(/\//g, '-')}`} className="pabip-print__page markdown">
            {group && <p className="pabip-eyebrow">{group}</p>}
            <MDXContent>
              <Content />
            </MDXContent>
          </article>
        ))}
      </main>
    </Layout>
  );
}
