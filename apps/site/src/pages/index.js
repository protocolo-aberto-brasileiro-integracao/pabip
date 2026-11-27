import React from 'react';
import Head from '@docusaurus/Head';
import {Redirect} from '@docusaurus/router';

// A aba padrão é Documentação (doc 02 §2.1). Em produção a raiz já responde 301 no
// servidor (build/_redirects, scripts/build-redirects.mjs); esta página é o fallback para
// servidores estáticos sem regras de redirect: fora do índice, com link para o destino.
export default function Home() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href="https://pabip.com.br/docs/introducao" />
        <meta httpEquiv="refresh" content="0; url=/docs/introducao" />
      </Head>
      <Redirect to="/docs/introducao" />
    </>
  );
}
