// Plugin local (Fase 4): grava o mapa fonte → rota de todas as páginas de docs
// (4 instâncias: docs, spec, adotantes, comunidade), na ordem das sidebars, para
// o scripts/build-llms.mjs gerar os .md gêmeos, /llms.txt e /llms-full.txt.
// O arquivo fica em .docusaurus/ (não é publicado).
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

export const MANIFEST_NAME = 'pabip-llms-manifest.json';

function flatten(items, group, out) {
  for (const it of items ?? []) {
    if (it.type === 'doc' || it.type === 'ref') out.push({id: it.id, group});
    else if (it.type === 'category') {
      if (it.link?.type === 'doc') out.push({id: it.link.id, group: group ?? it.label});
      flatten(it.items, group ?? it.label, out);
    }
  }
  return out;
}

export default function llmsManifest(context) {
  let data = null;
  return {
    name: 'pabip-llms-manifest',
    async allContentLoaded({allContent}) {
      const docsPlugins = allContent['docusaurus-plugin-content-docs'] ?? {};
      const pages = [];
      for (const [pluginId, content] of Object.entries(docsPlugins)) {
        for (const v of content.loadedVersions) {
          const order = Object.values(v.sidebars ?? {}).flatMap((s) => flatten(s, null, []));
          const pos = new Map(order.map((o, i) => [o.id, {i, group: o.group}]));
          for (const d of v.docs) {
            pages.push({
              pluginId,
              version: v.versionName,
              versionLabel: v.label,
              versionPath: v.path,
              isLast: v.isLast,
              id: d.id,
              permalink: d.permalink,
              source: d.source.replace(/^@site\//, ''),
              title: d.title,
              description: typeof d.frontMatter?.description === 'string' ? d.frontMatter.description : null,
              normative: typeof d.frontMatter?.normative === 'boolean' ? d.frontMatter.normative : null,
              order: pos.get(d.id)?.i ?? 9999,
              group: pos.get(d.id)?.group ?? null,
            });
          }
        }
      }
      data = {siteTitle: context.siteConfig.title, tagline: context.siteConfig.tagline, draft: process.env.PABIP_DRAFT === '1', pages};
    },
    async postBuild() {
      const dir = join(context.siteDir, '.docusaurus');
      mkdirSync(dir, {recursive: true});
      writeFileSync(join(dir, MANIFEST_NAME), JSON.stringify(data, null, 2));
    },
  };
}
