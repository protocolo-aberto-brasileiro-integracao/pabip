// @ts-check
// Sidebar da aba Comunidade (Fase 5): grupos e ordem do doc 02 §3.4.
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const group = (label, items) => ({type: 'category', label, collapsible: false, items});

const sidebars = {
  comunidade: [
    group('Participe', ['contribuir', 'canais']),
    group('Governança', ['governanca', 'licenca', 'seguranca', 'roadmap']),
    group('Marca', ['marca/identidade', 'marca/cores-e-tipografia', 'marca/logo']),
  ],
};

export default sidebars;
