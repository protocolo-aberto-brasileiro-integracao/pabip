// @ts-check
// Sidebar da aba Adotantes (Fase 5): grupos e ordem do doc 02 §3.3.
// Grupos de topo como rótulos fixos (não colapsáveis), como nas outras abas.
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const group = (label, items) => ({type: 'category', label, collapsible: false, items});

const sidebars = {
  adotantes: [
    group('Adotar o PABIP', ['index', 'como-aderir']),
    group('Conformidade', ['declarar-conformidade', 'selos']),
  ],
};

export default sidebars;
