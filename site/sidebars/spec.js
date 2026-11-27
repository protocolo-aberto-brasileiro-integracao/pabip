// @ts-check
// Sidebar da aba Especificação gerada a partir de page-map.yaml (subetapa 1.2):
// páginas sem grupo no topo; grupos como seções fixas (não colapsáveis, como
// o MCP); `subgroup` opcional vira categoria colapsada dentro do grupo.
import {docId, loadManifest, specPages} from '../scripts/lib/page-map.mjs';

const manifest = loadManifest();
const pages = specPages(manifest);

// Página com `group` não declarado em `groups` sumiria da sidebar em silêncio.
const groupIds = new Set(manifest.groups.map((g) => g.id));
const orphan = pages.filter((p) => p.group && !groupIds.has(p.group));
if (orphan.length) {
  throw new Error(`page-map.yaml: grupo inexistente em ${orphan.map((p) => `${p.id} (${p.group})`).join(', ')}`);
}

/** @type {any[]} */
const items = pages.filter((p) => !p.group).map(docId);

for (const group of manifest.groups) {
  const inGroup = pages.filter((p) => p.group === group.id);
  if (!inGroup.length) continue;
  /** @type {any[]} */
  const children = [];
  for (const p of inGroup) {
    if (!p.subgroup) {
      children.push(docId(p));
      continue;
    }
    let sub = children.find((c) => typeof c === 'object' && c.label === p.subgroup);
    if (!sub) {
      sub = {type: 'category', label: p.subgroup, collapsible: true, collapsed: true, items: []};
      children.push(sub);
    }
    sub.items.push(docId(p));
  }
  items.push({type: 'category', label: group.label, collapsible: false, items: children});
}

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {spec: items};

export default sidebars;
