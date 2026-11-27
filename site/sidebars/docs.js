// @ts-check
// Sidebar da aba Documentação (subetapa 3.1): grupos e ordem do doc 02 §3.1.
// Grupos de topo são rótulos fixos (não colapsáveis), como no MCP; o rótulo do
// grupo é o eyebrow da página. 3.2: subgrupo colapsável "Receber leituras de
// placa" (guia migrado do PDF; eyebrow = grupo-pai "Implementar") e grupo
// "Ferramentas" (Swagger UI).
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const group = (label, items) => ({type: 'category', label, collapsible: false, items});

const sidebars = {
  docs: [
    group('Comece aqui', ['introducao']),
    group('Sobre o PABIP', [
      'sobre/por-que-pabip',
      'sobre/arquitetura',
      'sobre/entes-e-fluxos',
      'sobre/deteccao-e-identificacao',
      'sobre/privacidade',
      'sobre/perfis-e-capacidades',
      'sobre/versionamento',
    ]),
    group('Implementar', [
      'implementar/por-onde-comecar',
      {
        type: 'category',
        label: 'Receber leituras de placa',
        collapsible: true,
        collapsed: true,
        items: [
          'implementar/leituras-de-placa/visao-geral',
          'implementar/leituras-de-placa/passo-1-autenticacao',
          'implementar/leituras-de-placa/passo-2-receber-batch',
          'implementar/leituras-de-placa/passo-3-detalhe',
          'implementar/leituras-de-placa/passo-4-sensor-node',
          'implementar/leituras-de-placa/checklist',
        ],
      },
    ]),
    group('Ferramentas', ['ferramentas/swagger-ui']),
    group('Ajuda', ['faq']),
  ],
};

export default sidebars;
