// build-llms (Fase 4; doc 03 §3): roda no postbuild, depois do `docusaurus build`.
// Lê o mapa fonte → rota gravado pelo plugin src/plugins/llms-manifest.mjs e gera,
// dentro do build:
//   - um .md gêmeo por página de conteúdo (mesma URL + .md);
//   - /llms.txt  (índice: título, descrição, links .md por aba e por versão);
//   - /llms-full.txt (Especificação na versão atual + Documentação + Comunidade; ver inLlmsFull).
// Uso: node scripts/build-llms.mjs [--build build] [--manifest .docusaurus/…json]
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {SITE_DIR} from './lib/page-map.mjs';
import {MANIFEST_FILE, TAB_LABEL, TAB_ORDER, INDEX_LINE, createConverter, inLlmsFull, mdUrlFor, twinDocument} from './lib/llms.mjs';

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : d;
};
const BUILD = join(SITE_DIR, arg('--build', 'build'));
const MANIFEST = join(SITE_DIR, arg('--manifest', MANIFEST_FILE));

if (!existsSync(MANIFEST)) {
  console.error(`build-llms: ${MANIFEST} ausente — rode \`npm run build\` (o plugin llms-manifest grava o mapa no postBuild).`);
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const pages = manifest.pages;
const routesBySource = new Map(pages.map((p) => [join(SITE_DIR, p.source), p.permalink]));
const permalinks = new Set(pages.map((p) => p.permalink));
const draft = process.env.PABIP_DRAFT === '1' || manifest.draft;

const errors = [];
const twins = new Map(); // permalink → {page, body (sem front matter/índice)}
for (const page of pages) {
  const file = join(SITE_DIR, page.source);
  const convert = createConverter({file, siteDir: SITE_DIR, permalink: page.permalink, routesBySource, permalinks, draft, errors});
  const {markdown} = convert(readFileSync(file, 'utf8'));
  const doc = twinDocument(page, markdown);
  const out = join(BUILD, mdUrlFor(page.permalink));
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, doc);
  twins.set(page.permalink, {page, doc});
}

// Ordem: aba (Documentação, Especificação, Adotantes, Comunidade) → versão (atual primeiro) → sidebar.
const sorted = [...pages].sort((a, b) =>
  TAB_ORDER.indexOf(a.pluginId) - TAB_ORDER.indexOf(b.pluginId) || Number(b.isLast) - Number(a.isLast) || a.order - b.order || a.permalink.localeCompare(b.permalink));

const line = (p) => `- [${p.title}](${mdUrlFor(p.permalink)})${p.description ? `: ${p.description}` : ''}`;
const L = [
  `# ${manifest.siteTitle}`,
  '',
  `> ${manifest.tagline}. Especificação técnica aberta para a cooperação entre o setor privado (Ente Privado) e o poder público (Ente Público) em segurança urbana no Brasil. Texto normativo em português do Brasil; em caso de dúvida, prevalece a Especificação.`,
  '',
  'Cada página do site tem uma versão em Markdown na mesma URL com o sufixo `.md`. O texto completo da Especificação (versão atual), da Documentação e da Comunidade está em [/llms-full.txt](/llms-full.txt).',
];
for (const tab of TAB_ORDER) {
  const ofTab = sorted.filter((p) => p.pluginId === tab);
  const versions = [...new Set(ofTab.map((p) => p.versionLabel))];
  for (const v of versions) {
    const ofV = ofTab.filter((p) => p.versionLabel === v);
    L.push('', tab === 'spec' ? `## ${TAB_LABEL[tab]} — ${v}` : `## ${TAB_LABEL[tab]}`, '');
    let group;
    for (const p of ofV) {
      if (p.group && p.group !== group) { if (group !== undefined) L.push(''); L.push(`### ${p.group}`, ''); }
      else if (!p.group && group) L.push('');
      group = p.group;
      L.push(line(p));
    }
  }
}
L.push('', '## Opcional', '', '- [Texto completo](/llms-full.txt): Especificação (versão atual), Documentação e Comunidade concatenadas em um só arquivo.', '');
writeFileSync(join(BUILD, 'llms.txt'), L.join('\n'));

// llms-full: Especificação (só a versão atual, isLast) + Documentação + Comunidade, na ordem do índice.
const full = sorted.filter(inLlmsFull);
const strip = (doc) => doc.replace(/^---\n[\s\S]*?\n---\n\n/, '').replace(`${INDEX_LINE}\n\n`, '').trim();
const F = [
  `# ${manifest.siteTitle} — texto completo`,
  '',
  `> ${manifest.tagline}. Especificação (${full.find((p) => p.pluginId === 'spec')?.versionLabel ?? '—'}), Documentação e Comunidade. Índice em [/llms.txt](/llms.txt).`,
];
for (const p of full) F.push('', '---', '', `Fonte: [${mdUrlFor(p.permalink)}](${mdUrlFor(p.permalink)})`, '', strip(twins.get(p.permalink).doc));
writeFileSync(join(BUILD, 'llms-full.txt'), `${F.join('\n')}\n`);

if (errors.length) {
  for (const e of errors) console.error(`build-llms: ✗ ${e}`);
  process.exit(1);
}
console.log(`build-llms: ok — ${twins.size} .md gêmeos, llms.txt (${pages.length} páginas), llms-full.txt (${full.length} páginas)`);
