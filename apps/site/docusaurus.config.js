// @ts-check
import remarkNormativeKw from './src/remark/normative-kw.mjs';
import rehypeFocusableTables from './src/rehype/focusable-tables.mjs';
import {prismLight, prismDark} from './src/theme/prism-pabip.mjs';
import {mermaidThemeVariables, mermaidThemeCSS} from './src/theme/mermaid-pabip.mjs';
import llmsManifest from './src/plugins/llms-manifest.mjs';
import searchFold from './src/plugins/search-fold.mjs';
import {SITE_REDIRECTS, specAtual, specAtualPath, specSnapshots} from './redirects.mjs';
import {execFileSync} from 'node:child_process';

// "Última atualização" e <lastmod> vêm do git; o Docusaurus falha com showLastUpdateTime
// fora de um repositório (ex.: build da imagem Docker, que não leva o .git). Sem git, sem data.
const inGit = (() => {
  try {
    execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {stdio: 'ignore'});
    return true;
  } catch {
    return false;
  }
})();

// Fase 6: versões congeladas da Especificação (scripts/snapshot-version.mjs): a mais recente
// é a versão ATUAL (/especificacao/v0.4/…); o PROTOCOLO.md vivo é o RASCUNHO. A lista de
// redirecionamentos e o caminho da Atual ficam em redirects.mjs (também gera o _redirects).
// Configuração do site do PABIP (subetapa 1.1 — scaffold).
// Marca (2.1): tokens/logos copiados por scripts/sync-brand.mjs; fontes locais.
// Layout MCP (2.2): src/css/layout.css + wraps em src/theme (sem eject).

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'PABIP',
  tagline:
    'Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública',

  future: {
    v4: true,
  },

  // Domínio de produção.
  favicon: 'img/favicon.svg',

  url: 'https://pabip.com.br',
  baseUrl: '/',
  // URLs sem barra final em tudo (canonical, sitemap, links): cada página vira <rota>.html,
  // que o Cloudflare (html_handling auto-trailing-slash) e o Caddy servem em /<rota> sem
  // redirecionar. Com barra, o canonical apontava para uma URL que respondia 307.
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',

  markdown: {
    format: 'detect',
    mermaid: true,
  },

  themes: [
    '@docusaurus/theme-mermaid',
    // Fase 5: busca local offline (⌘K/Ctrl+K), índice gerado no build, 0 rede externa.
    // pt via lunr-languages; as 4 instâncias de docs; versões da spec pela instância 'spec'.
    // Termos sem acento: src/plugins/search-fold.mjs (stemmer pt sobre o termo sem diacríticos).
    [
      '@easyops-cn/docusaurus-search-local',
      /** @type {import('@easyops-cn/docusaurus-search-local').PluginOptions} */
      ({
        hashed: true,
        language: ['pt'],
        indexDocs: true,
        indexBlog: false,
        indexPages: false,
        docsRouteBasePath: ['docs', 'especificacao', 'adotantes', 'comunidade'],
        docsDir: ['content/docs', '.generated/spec', 'content/adotantes', 'content/comunidade', 'spec_versioned_docs'],
        docsPluginIdForPreferredVersion: 'spec',
        searchBarShortcut: true,
        searchBarShortcutKeymap: 'mod+k',
        searchBarShortcutHint: true,
        searchBarPosition: 'right',
        searchResultLimits: 8,
        explicitSearchResultPath: true,
        removeDefaultStopWordFilter: false,
        // Fase 6 (revisão 5): o glifo "⌁" e as amostras visuais dos selos não entram
        // no índice (os trechos mostravam "⌁Signatário" e "Selos Selos").
        ignoreCssSelectors: ['.pabip-selos', '.pabip-selo__marca'],
      }),
    ],
  ],

  // 3.1: placeholders <Dono> só aparecem em build de rascunho (PABIP_DRAFT=1);
  // o check-placeholders bloqueia o build de release se houver algum.
  customFields: {
    pabipDraft: process.env.PABIP_DRAFT === '1',
  },

  clientModules: ['./src/client/escape-menu.js'],

  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        // Instância padrão (id 'default') = aba Documentação.
        docs: {
          path: 'content/docs',
          routeBasePath: 'docs',
          // Data do último commit da página: "Última atualização" e <lastmod> do sitemap.
          showLastUpdateTime: inGit,
          sidebarPath: './sidebars/docs.js',
          breadcrumbs: false,
          rehypePlugins: [rehypeFocusableTables],
        },
        blog: false,
        // Fase 4: sitemap nativo; fixtures de QA e a raiz (só redireciona) ficam fora.
        sitemap: {lastmod: inGit ? 'date' : null, ignorePatterns: ['/qa/**', '/', '/search', '/especificacao/*/imprimir']},
        theme: {
          // Ordem: tokens da marca → @font-face locais → mapeamento para Infima.
          customCss: ['./src/css/tokens.css', './src/css/fonts.css', './src/css/brand.css', './src/css/layout.css', './src/css/components.css', './src/css/print.css'],
        },
      }),
    ],
  ],

  plugins: [
    // Fase 4: mapa fonte → rota para os .md gêmeos e /llms.txt (scripts/build-llms.mjs).
    llmsManifest,
    // Fase 5: busca sem acento (índice e consulta).
    searchFold,
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'spec',
        // Gerado a partir de PROTOCOLO.md (subetapa 1.2); não editar à mão.
        path: '.generated/spec',
        routeBasePath: 'especificacao',
        // Data do último commit da página: "Última atualização" e <lastmod> do sitemap.
        showLastUpdateTime: inGit,
        sidebarPath: './sidebars/spec.js',
        breadcrumbs: false,
        rehypePlugins: [rehypeFocusableTables],
        // Realce de DEVE/DEVERIA/PODE… (doc 03 §2.3 item 3c).
        remarkPlugins: [remarkNormativeKw],
        lastVersion: specAtual ?? 'current',
        versions: {
          current: {
            label: 'Rascunho (v0.5)',
            path: 'rascunho',
            // Com versão Atual publicada, o Rascunho mostra o banner "não lançada".
            banner: specAtual ? 'unreleased' : 'none',
            badge: true,
          },
          ...Object.fromEntries(
            specSnapshots.map((v, i) => [
              v,
              {label: i === 0 ? `${v} · Atual` : v, path: v, banner: i === 0 ? 'none' : 'unmaintained', badge: true},
            ]),
          ),
        },
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'adotantes',
        path: 'content/adotantes',
        routeBasePath: 'adotantes',
        // Data do último commit da página: "Última atualização" e <lastmod> do sitemap.
        showLastUpdateTime: inGit,
        sidebarPath: './sidebars/adotantes.js',
        breadcrumbs: false,
        rehypePlugins: [rehypeFocusableTables],
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'comunidade',
        path: 'content/comunidade',
        routeBasePath: 'comunidade',
        // Data do último commit da página: "Última atualização" e <lastmod> do sitemap.
        showLastUpdateTime: inGit,
        sidebarPath: './sidebars/comunidade.js',
        breadcrumbs: false,
        rehypePlugins: [rehypeFocusableTables],
      },
    ],
    [
      // Alias da spec (doc 02 §2.2): → versão Atual; → Rascunho enquanto não houver Atual.
      '@docusaurus/plugin-client-redirects',
      {
        redirects: SITE_REDIRECTS,
      },
    ],
  ],

  // Dados estruturados do site (JSON-LD) em todas as páginas; cada página de docs/spec soma
  // TechArticle e BreadcrumbList (src/theme/DocItem/Metadata).
  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': 'https://pabip.com.br/#website',
            url: 'https://pabip.com.br',
            name: 'PABIP',
            alternateName: 'Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública',
            inLanguage: 'pt-BR',
            publisher: {'@id': 'https://pabip.com.br/#organization'},
          },
          {
            '@type': 'Organization',
            '@id': 'https://pabip.com.br/#organization',
            name: 'PABIP — Protocolo Aberto Brasileiro de Integração Público-Privado',
            url: 'https://pabip.com.br',
            logo: 'https://pabip.com.br/img/og-pabip.png',
            sameAs: ['https://github.com/protocolo-aberto-brasileiro-integracao'],
          },
        ],
      }),
    },
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Imagem de compartilhamento (og:image / twitter:image): scripts/build-og-image.mjs.
      image: 'img/og-pabip.png',
      // Padrão para páginas sem description própria (as de docs/spec têm a delas).
      metadata: [
        {
          name: 'description',
          content:
            'Especificação técnica aberta para a cooperação entre o setor privado e o poder público em segurança urbana no Brasil.',
        },
        {property: 'og:locale', content: 'pt_BR'},
        {property: 'og:site_name', content: 'PABIP'},
        {name: 'twitter:image:alt', content: 'PABIP — Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública'},
      ],
      // Sintaxe só com cores da marca (sem azul).
      prism: {theme: prismLight, darkTheme: prismDark},
      colorMode: {
        respectPrefersColorScheme: true,
      },
      // Diagramas só com a paleta da marca (claro: themeVariables; escuro: themeCSS + variáveis CSS).
      mermaid: {
        theme: {light: 'base', dark: 'base'},
        options: {themeVariables: mermaidThemeVariables, themeCSS: mermaidThemeCSS},
      },
      docs: {
        sidebar: {autoCollapseCategories: false},
      },
      // Rodapé enxuto, como o MCP (uma linha, border-top).
      footer: {
        style: 'light',
        links: [
          {label: 'Especificação', to: specAtualPath},
          {label: 'Comunidade', to: '/comunidade/contribuir'},
        ],
        copyright: 'PABIP · Protocolo aberto · Texto normativo em português do Brasil',
      },
      navbar: {
        title: '',
        logo: {
          alt: 'PABIP — Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública',
          src: 'img/logo-horizontal.svg',
          srcDark: 'img/logo-horizontal-negativo.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docs',
            position: 'left',
            label: 'Documentação',
          },
          {
            type: 'docSidebar',
            docsPluginId: 'spec',
            sidebarId: 'spec',
            position: 'left',
            label: 'Especificação',
          },
          {
            type: 'docSidebar',
            docsPluginId: 'adotantes',
            sidebarId: 'adotantes',
            position: 'left',
            label: 'Adotantes',
          },
          {
            type: 'docSidebar',
            docsPluginId: 'comunidade',
            sidebarId: 'comunidade',
            position: 'left',
            label: 'Comunidade',
          },
          {
            // Seletor de versão: só aparece na aba Especificação (wrap em src/theme).
            type: 'docsVersionDropdown',
            docsPluginId: 'spec',
            position: 'right',
            className: 'pabip-version',
          },
          {
            // Fase 5: busca local (⌘K/Ctrl+K) no lugar do placeholder da 2.2.
            type: 'search',
            position: 'right',
            className: 'pabip-search-item',
          },
        ],
      },
    }),
};

export default config;
