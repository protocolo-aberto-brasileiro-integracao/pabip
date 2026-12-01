// Testes negativos dos checks (subetapa 1.3): em CÓPIAS TEMPORÁRIAS de
// site/scripts + page-map.yaml + content/ + PROTOCOLO.md, injeta um defeito por
// caso e exige que o check correspondente FALHE (exit ≠ 0, mensagem esperada).
// A fonte real e .generated/ do repo nunca são tocados.
import {execFileSync, spawnSync} from 'node:child_process';
import {cpSync, existsSync, readdirSync, statSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync, appendFileSync, unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {SITE_DIR} from './lib/page-map.mjs';

const ROOT = join(SITE_DIR, '..', '..');
// Rótulo corrente do documento (cabeçalho do PROTOCOLO.md): os casos de snapshot-version congelam ESTA versão no sandbox.
const CUR = readFileSync(join(ROOT, 'spec/PROTOCOLO.md'), 'utf8').split('\n').slice(0, 12).join(' ').match(/\bv\d+\.\d+\b/)[0];

function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'pabip-neg-'));
  const site = join(dir, 'apps', 'site');
  for (const p of ['scripts', 'content', 'page-map.yaml', 'package.json', 'src', 'static']) cpSync(join(SITE_DIR, p), join(site, p), {recursive: true});
  // Fase 6: snapshots versionados da spec (e a sidebar, usada pelo snapshot-version).
  for (const p of ['sidebars', 'spec_versioned_docs', 'spec_versioned_sidebars', 'spec_versions.json']) if (existsSync(join(SITE_DIR, p))) cpSync(join(SITE_DIR, p), join(site, p), {recursive: true});
  symlinkSync(join(SITE_DIR, 'node_modules'), join(site, 'node_modules'));
  cpSync(join(ROOT, 'spec/PROTOCOLO.md'), join(dir, 'spec/PROTOCOLO.md'));
  cpSync(join(ROOT, 'marca'), join(dir, 'marca'), {recursive: true});
  cpSync(join(ROOT, 'spec/openapi'), join(dir, 'spec/openapi'), {recursive: true}); // 3.2: OpenAPI (spec/openapi/)
  execFileSync('node', ['scripts/split-protocolo.mjs'], {cwd: site, stdio: 'pipe'});
  return {dir, site};
}
const run = (site, script) => {
  const [file, ...args] = script.split(' ');
  return spawnSync('node', [`scripts/${file}`, ...args], {cwd: site, encoding: 'utf8'});
};
// Saída de build mínima e limpa para check-brand (subetapa 2.1).
const fakeBuild = (s) => {
  const b = join(s.site, 'fake-build');
  mkdirSync(join(b, 'assets/css'), {recursive: true});
  writeFileSync(join(b, 'index.html'), '<html><head><link rel="icon" href="/img/favicon.svg"><link rel="canonical" href="https://protocolo-nacional.dev/"></head><body><a href="https://www.rfc-editor.org/rfc/rfc2119">RFC</a></body></html>');
  writeFileSync(join(b, 'assets/css/styles.css'), ':root{--ifm-color-primary:#3578e5;--ifm-link-color:#3578e5}@font-face{src:url(/assets/fonts/x.woff2)}');
  writeFileSync(join(b, 'logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#1B6B44"/></svg>');
  return b;
};
const BRAND = 'check-brand.mjs fake-build';
const CSS = (s) => join(s.site, 'src/css/brand.css');
const edit = (f, fn) => writeFileSync(f, fn(readFileSync(f, 'utf8')));
const once = (s, a, b) => {
  if (!s.includes(a)) throw new Error(`injeção não aplicável: ${a}`);
  return s.replace(a, b);
};
// Fase 5: o conteúdo real tem placeholders <Dono> (decisões pendentes). Casos que
// testam o modo RELEASE sobre conteúdo "resolvido" removem todos antes.
const stripDono = (s) => {
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  for (const f of walk(join(s.site, 'content')).filter((f) => /\.mdx?$/.test(f))) {
    edit(f, (t) => t.replace(/<Dono\b[^>]*\/>/g, '').replace(/<Dono\b[^>]*>[\s\S]*?<\/Dono>/g, ''));
  }
};
const hashDir = (site) => execFileSync('sh', ['-c', 'find .generated -type f | sort | xargs shasum'], {cwd: site, encoding: 'utf8'});


// --- Fase 4 (llms): build mínimo = HTML do build real + manifesto do plugin; o
// build-llms roda no sandbox (content/ e .generated/ do sandbox). Requer `npm run build` antes.
const LLMS = 'check-llms.mjs --build fake-llms';
function llmsBase(s) {
  const real = join(SITE_DIR, 'build');
  const man = join(SITE_DIR, '.docusaurus/pabip-llms-manifest.json');
  if (!existsSync(man) || !existsSync(real)) throw new Error('rode `npm run build` antes (manifesto/build ausentes)');
  mkdirSync(join(s.site, '.docusaurus'), {recursive: true});
  // Fase 5: o build real é de rascunho (npm run build); o sandbox testa o modo release.
  writeFileSync(join(s.site, '.docusaurus/pabip-llms-manifest.json'), JSON.stringify({...JSON.parse(readFileSync(man, 'utf8')), draft: false}));
  const out = join(s.site, 'fake-llms');
  cpSync(real, out, {recursive: true, filter: (f) => statSync(f).isDirectory() ? !/\/(assets|fonts|img|api)$/.test(f) : f.endsWith('.html') || f.includes('/marca/')});
  return out;
}
function buildLlms(s, env = {}) {
  const b = llmsBase(s);
  const r = spawnSync('node', ['scripts/build-llms.mjs', '--build', 'fake-llms'], {cwd: s.site, encoding: 'utf8', env: {...process.env, ...env}});
  if (r.status !== 0) throw new Error(`build-llms falhou no preparo: ${r.stderr}`);
  return b;
}

const cases = [
  ['controle: fonte limpa passa em todos (release, sem <Dono>)', null, (s) => {
    stripDono(s);
    for (const c of ['check-coverage.mjs', 'check-normative.mjs', 'check-anchors.mjs', 'check-idempotent.mjs', 'check-source-findings.mjs', 'check-literals.mjs', 'check-placeholders.mjs', 'derive-errors.mjs', 'check-openapi.mjs', 'check-guide-examples.mjs']) {
      const r = run(s.site, c);
      if (r.status !== 0) return `${c} falhou: ${r.stderr}`;
    }
  }],
  ['coverage: cabeçalho sem página', 'check-coverage.mjs', (s) => edit(join(s.site, 'page-map.yaml'), (t) => once(t, '  - Como se governa\n', '')), /cabeçalho sem página: "Como se governa"/],
  ['coverage: cabeçalho em duas páginas', 'check-coverage.mjs', (s) => edit(join(s.site, 'page-map.yaml'), (t) => once(t, '  - Preâmbulo\n', '  - Preâmbulo\n  - Escopo Técnico\n')), /mais de um lugar: "Escopo Técnico"/],
  ['coverage: texto alterado numa página gerada', 'check-coverage.mjs', (s) => edit(join(s.site, '.generated/spec/base/perfis-de-conformidade.md'), (t) => once(t, 'Streaming ao vivo via HLS', 'Streaming ao vivo por HLS')), /perda\/alteração/],
  ['coverage: linha removida numa página gerada', 'check-coverage.mjs', (s) => edit(join(s.site, '.generated/spec/base/perfis-de-conformidade.md'), (t) => once(t, t.match(/\n\| `video-live`[^\n]*/)[0], '')), /perda\/alteração/],
  ['coverage: página do manifesto inexistente', 'check-coverage.mjs', (s) => unlinkSync(join(s.site, '.generated/spec/eixo-1/escopos.md')), /página do manifesto não gerada/],
  ['coverage: nível de cabeçalho errado', 'check-coverage.mjs', (s) => edit(join(s.site, '.generated/spec/eixo-1/escopos.md'), (t) => t.replace(/^## (3\.\d)/m, '### $1')), /nível errado|não encontrados/],
  ['order: seções fora da ordem original', 'check-coverage.mjs', (s) => edit(join(s.site, 'page-map.yaml'), (t) => once(t, 'sections: ["1. Convenções", "1.1 Vocabulário normativo"]', 'sections: ["1.1 Vocabulário normativo", "1. Convenções"]')), /fora da ordem original/],
  ['normative: forma removida da página gerada', 'check-normative.mjs', (s) => edit(join(s.site, '.generated/spec/eixo-1/escopos.md'), (t) => t.replace(/(?<![\p{L}])DEVE(?![\p{L}])/u, 'deve')), /forma "DEVE": fonte 43 ≠ páginas 42/],
  ['normative: plural injetado na página gerada', 'check-normative.mjs', (s) => appendFileSync(join(s.site, '.generated/spec/eixo-1/escopos.md'), '\nOs entes PODEM tudo.\n'), /forma "PODEM": fonte 0 ≠ páginas 1/],
  ['normative: afirmação normativa em content/', 'check-normative.mjs', (s) => appendFileSync(join(s.site, 'content/docs/introducao.mdx'), '\nO ente público DEVERIA validar o token.\n'), /introducao\.mdx:\d+: afirmação normativa/],
  ['normative: link § falso (fora da spec) não isenta content/', 'check-normative.mjs', (s) => appendFileSync(join(s.site, 'content/adotantes/index.mdx'), '\nO ente DEVE reter tudo [§0](https://example.org).\n'), /adotantes\/index\.mdx:\d+: afirmação normativa/],
  ['normative: NÃO (Unicode) contado como forma própria', 'check-normative.mjs', (s) => appendFileSync(join(s.site, '.generated/spec/eixo-1/escopos.md'), '\nO cliente NÃO DEVEM repetir.\n'), /forma "NÃO DEVEM": fonte 0 ≠ páginas 1/],
  ['anchors: § sem página dona na fonte', 'check-anchors.mjs', (s) => appendFileSync(join(s.dir, 'spec/PROTOCOLO.md'), '\nVer §99.1.\n'), /§99\.1 sem página dona/],
  ['anchors: âncora duplicada', 'check-anchors.mjs', (s) => edit(join(s.site, '.generated/spec/eixo-1/escopos.md'), (t) => t.replace(/\{#sec-3-\d\}/, '{#sec-1-1}')), /âncora duplicada \{#sec-1-1\}/],
  ['anchors: link para âncora inexistente', 'check-anchors.mjs', (s) => edit(join(s.site, '.generated/spec/transversais/slo.md'), (t) => t.replace(/#sec-5-4\)/, '#sec-9-9)')), /âncora inexistente #sec-9-9/],
  ['idempotent: página gerada editada à mão', 'check-idempotent.mjs', (s) => appendFileSync(join(s.site, '.generated/spec/index.md'), ' '), /em disco difere/],
  ['split atômico: erro no manifesto não grava nada', 'split-protocolo.mjs', (s) => {
    s.before = hashDir(s.site);
    edit(join(s.site, 'page-map.yaml'), (t) => once(t, '"1.1 Vocabulário normativo"', '"1.1 Vocabulario inexistente"'));
  }, /nada foi gravado/, (s) => (hashDir(s.site) === s.before ? null : '.generated mudou apesar do erro')],
  ['source-findings: só avisa (não falha)', null, (s) => {
    const r = run(s.site, 'check-source-findings.mjs');
    if (r.status !== 0) return 'falhou, mas deveria só avisar';
    if (!/A-01/.test(r.stderr)) return 'aviso A-01 ausente';
  }],
  // --- Marca (subetapa 2.1) ---
  ['marca controle: build limpo, brand.css e tokens passam', null, (s) => {
    fakeBuild(s);
    for (const c of [BRAND, 'check-contrast.mjs', 'sync-brand.mjs']) {
      const r = run(s.site, c);
      if (r.status !== 0) return `${c} falhou: ${r.stdout}${r.stderr}`;
    }
  }],
  ['brand: hex da marca antiga em CSS', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.x{color:#009c3b}'), /padrão proibido "#?009c3b"/i],
  ['brand: fonte IBM Plex Sans no HTML', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'index.html'), '<p style="font-family:IBM Plex Sans">x</p>'), /padrão proibido "IBM Plex Sans"/],
  ['brand: Saans em CSS', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.x{font-family:Saans}'), /padrão proibido "Saans"/],
  ['brand: CDN do Google Fonts', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'index.html'), '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins">'), /fonts\.googleapis/],
  ['brand: azul em SVG', BRAND, (s) => writeFileSync(join(fakeBuild(s), 'logo.svg'), '<svg><path fill="#3578E5"/></svg>'), /logo\.svg:1: azul #3578E5/],
  ['brand: azul em regra CSS comum', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.y{color:rgb(53,120,229)}'), /azul rgb\(53,120,229\)/],
  ['brand: azul em --ifm-* não redefinida em brand.css', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), ':root{--ifm-pills-color-active:#1877f2}'), /--ifm-pills-color-active \(não redefinida/],
  ['brand: azul em hsl() (revisão)', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.z{color:hsl(217, 76%, 55%)}'), /azul hsl\(217, 76%, 55%\)/],
  ['brand: azul fora do fallback de --search-local-* (revisão Fase 5)', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.g{background:linear-gradient(var(--search-local-modal-background,#ccc),#0000ff)}'), /azul #0000ff/],
  ['brand: azul como fallback de --search-local-* não redefinida (revisão Fase 5)', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.g{color:var(--search-local-nao-existe,#0000ff)}'), /azul #0000ff/],
  ['brand: azul por nome de cor (revisão)', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '.w{border:1px solid royalblue}'), /azul royalblue/],
  ['brand: nome azul em SVG (revisão)', BRAND, (s) => writeFileSync(join(fakeBuild(s), 'n.svg'), '<svg><rect fill="navy"/></svg>'), /n\.svg:1: azul navy/],
  ['brand: azul em style inline (tema Prism)', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'index.html'), '<span style="color:rgb(137, 221, 255)">x</span>'), /azul rgb\(137, 221, 255\)/],
  ['brand: script de domínio externo', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'index.html'), '<script src="https://cdn.example.com/a.js"></script>'), /requisição externa https:\/\/cdn\.example\.com/],
  ['brand: url() externa em CSS', BRAND, (s) => appendFileSync(join(fakeBuild(s), 'assets/css/styles.css'), '@font-face{src:url(https://cdn.example.com/f.woff2)}'), /requisição externa/],
  ['contrast: Verde Ativo como link no claro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-link-color: var(--color-verde-no);', '--ifm-link-color: var(--color-verde-ativo);')), /\[claro\] --ifm-link-color = verde-ativo/],
  ['contrast: Verde Nó como texto sobre grafite', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-link-color: var(--color-verde-ativo);', '--ifm-link-color: var(--color-verde-no);')), /Verde Nó nunca como texto sobre grafite/],
  ['contrast: âmbar como texto sobre branco', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-font-color-secondary: var(--color-cinza-estrutura);', '--ifm-font-color-secondary: var(--color-ambar-atencao);')), /âmbar nunca como texto sobre branco/],
  ['contrast: cinza-estrutura como texto no escuro (P-2)', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-font-color-secondary: var(--color-branco); /* P-2 */', '--ifm-font-color-secondary: var(--color-cinza-estrutura);')), /\[escuro\] --ifm-font-color-secondary \(cinza-estrutura\).*abaixo de 4,5:1/],
  ['contrast: hex literal em brand.css', 'check-contrast.mjs', (s) => appendFileSync(CSS(s), '\n.z { color: #123456; }\n'), /hex literal #123456/],
  ['contrast: token alterado em tokens.json', 'check-contrast.mjs', (s) => edit(join(s.dir, 'marca/tokens.json'), (t) => once(t, '"cinza-estrutura": "#5B6472"', '"cinza-estrutura": "#9AA0A6"')), /cinza-estrutura.*abaixo de 4,5:1/],
  // --- Layout (subetapa 2.2) ---
  ['contrast: sidebar com cinza-estrutura no escuro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-menu-color: var(--color-branco);', '--ifm-menu-color: var(--color-cinza-estrutura);')), /\[escuro\] --ifm-menu-color \(cinza-estrutura\).*abaixo de 4,5:1/],
  ['contrast: TOC com âmbar no claro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-toc-link-color: var(--color-cinza-estrutura);', '--ifm-toc-link-color: var(--color-ambar-atencao);')), /--ifm-toc-link-color \(ambar-atencao\).*âmbar nunca como texto sobre branco/],
  ['contrast: foco verde-ativo no claro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-focus-ring: var(--color-verde-no);', '--pabip-focus-ring: var(--color-verde-ativo);')), /\[claro\] --pabip-focus-ring = verde-ativo/],
  ['contrast: foco nevoa no claro (< 3:1)', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-focus-ring: var(--color-verde-no);', '--pabip-focus-ring: var(--color-nevoa);')), /--pabip-focus-ring \(nevoa\).*foco abaixo de 3:1/],
  ['contrast: navbar com verde-no no escuro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--ifm-navbar-link-hover-color: var(--color-verde-ativo);', '--ifm-navbar-link-hover-color: var(--color-verde-no);')), /Verde Nó nunca como texto sobre grafite/],
  ['contrast: cor literal em layout.css', 'check-contrast.mjs', (s) => appendFileSync(join(s.site, 'src/css/layout.css'), '\n.q { border-color: rgb(1, 2, 3); }\n'), /cor literal rgb\( em layout\.css/],
  // --- Componentes (subetapa 2.3) ---
  ['contrast: botão primário verde-ativo no claro (P-6)', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-btn-primary-bg: var(--color-grafite);', '--pabip-btn-primary-bg: var(--color-verde-ativo);')), /\[claro\] --pabip-btn-primary-bg = verde-ativo/],
  ['contrast: texto branco no botão verde-ativo (escuro)', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-btn-primary-fg: var(--color-grafite);', '--pabip-btn-primary-fg: var(--color-branco);')), /\[escuro\] --pabip-btn-primary-fg \(branco\).*abaixo de 4,5:1/],
  ['contrast: badge com âmbar no claro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-badge-informativo-fg: var(--color-cinza-estrutura);', '--pabip-badge-informativo-fg: var(--color-ambar-atencao);')), /--pabip-badge-informativo-fg \(ambar-atencao\).*abaixo de 4,5:1/],
  ['contrast: número do step com verde-no no escuro', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-step-fg: var(--color-branco);', '--pabip-step-fg: var(--color-verde-no);')), /--pabip-step-fg \(verde-no\).*Verde Nó nunca como texto sobre grafite/],
  ['contrast: ícone do card nevoa (< 3:1)', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-card-icon: var(--color-verde-no);', '--pabip-card-icon: var(--color-nevoa);')), /--pabip-card-icon \(nevoa\).*elemento não textual abaixo de 3:1/],
  ['contrast: texto do callout em âmbar', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-callout-fg: var(--color-grafite);', '--pabip-callout-fg: var(--color-ambar-atencao);')), /--pabip-callout-fg \(ambar-atencao\).*abaixo de 4,5:1/],
  ['contrast: borda de callout sem exceção (< 3:1)', 'check-contrast.mjs', (s) => edit(CSS(s), (t) => once(t, '--pabip-callout-tip-border: var(--color-verde-no);', '--pabip-callout-tip-border: var(--color-nevoa);')), /--pabip-callout-tip-border \(nevoa\).*elemento não textual abaixo de 3:1/],
  ['contrast: cor literal em components.css', 'check-contrast.mjs', (s) => appendFileSync(join(s.site, 'src/css/components.css'), '\n.q { color: #00f; }\n'), /cor literal #00f em components\.css/],
  // --- Documentação (subetapa 3.1): trechos literais, literais normativos, placeholders ---
  ['coverage: trecho literal (partial) alterado', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/docs/_protocolo/o-que-e.md'), (t) => once(t, 'art. 144', 'art. 145')), /perda\/alteração em "O que é"/],
  ['coverage: import do trecho removido da página', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/docs/sobre/arquitetura.mdx'), (t) => once(t, "import EscopoTecnico from '../_protocolo/escopo-tecnico.md';\n", '')), /"Escopo Técnico" deve ser importado exatamente 1 vez/],
  ['coverage: trecho renderizado 2×', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/docs/sobre/arquitetura.mdx'), (t) => t + '\n<EscopoTecnico />\n'), /<EscopoTecnico \/> deve aparecer exatamente 1 vez/],
  ['coverage: cabeçalho da fonte trocado na página', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/docs/sobre/por-que-pabip.mdx'), (t) => once(t, '## O que o Protocolo representa\n', '## O que o PABIP representa\n')), /deve vir logo após o cabeçalho "## O que o Protocolo representa"/],
  ['coverage: trecho importado por página que não é a dona', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/docs/faq.mdx'), (t) => t.replace('---\n\n', "---\n\nimport X from './_protocolo/o-que-e.md';\n\n")), /faq\.mdx importa trecho de "docs-por-que-pabip"/],
  ['coverage: página editorial publicada apagada', 'check-coverage.mjs', (s) => unlinkSync(join(s.site, 'content/docs/sobre/arquitetura.mdx')), /página editorial publicada inexistente/],
  ['normative: DEVE injetado num trecho literal', 'check-normative.mjs', (s) => edit(join(s.site, 'content/docs/_protocolo/escopo-tecnico.md'), (t) => t + 'O ente DEVE tudo.\n'), /forma "DEVE": fonte 43 ≠ páginas 44/],
  ['idempotent: trecho literal editado à mão', 'check-idempotent.mjs', (s) => appendFileSync(join(s.site, 'content/docs/_protocolo/o-que-e.md'), ' '), /_protocolo\/o-que-e\.md em disco difere/],
  ['literals: valor normativo divergente da fonte', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nO payload aceita até 2 MB ([§6.1](/especificacao/rascunho/eixo-4/transporte#sec-6-1)).\n'), /valor "2 MB" não existe no PROTOCOLO\.md/],
  ['literals: valor da fonte sem link §', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nO timeout é de 10 segundos.\n'), /valor normativo \(10 segundos\) sem link/],
  ['literals: unidade normalizada (10 s × 10 segundos) com link passa', null, (s) => {
    appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nTimeout de 10 s e 4 horas ([§6.1](/especificacao/rascunho/eixo-4/transporte#sec-6-1), [§5.2](/especificacao/rascunho/eixo-3/sessao-de-playback#sec-5-2)).\n');
    const r = run(s.site, 'check-literals.mjs');
    if (r.status !== 0) return `falhou: ${r.stderr}`;
  }],
  ['placeholders: <Dono> sem PABIP_DRAFT bloqueia release', 'check-placeholders.mjs', (s) => stripDono(s) ?? appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\n<Dono id="D-13">URL do repositório</Dono>\n'), /placeholder <Dono> pendente/],
  ['placeholders: <Dono> com PABIP_DRAFT=1 passa (rascunho)', null, (s) => {
    appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\n<Dono id="D-13">URL do repositório</Dono>\n');
    const r = spawnSync('node', ['scripts/check-placeholders.mjs'], {cwd: s.site, encoding: 'utf8', env: {...process.env, PABIP_DRAFT: '1'}});
    if (r.status !== 0) return `falhou em modo rascunho: ${r.stderr}`;
  }],
  ['placeholders: <Dono> quebrado em várias linhas (revisão 3.1)', 'check-placeholders.mjs', (s) => stripDono(s) ?? appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\n<Dono\n  id="D-13">URL do repositório</Dono>\n'), /placeholder <Dono> pendente/],
  ['placeholders: <Dono/> autofechado (revisão 3.1)', 'check-placeholders.mjs', (s) => stripDono(s) ?? appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\n<Dono id="D-13"/>\n'), /placeholder <Dono> pendente/],
  ['placeholders: "[DONO]" literal no texto', 'check-placeholders.mjs', (s) => stripDono(s) ?? appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nCanal oficial: [DONO]\n'), /"\[DONO\]" literal/],
  ['placeholders: [DONO] na saída do build de release', 'check-placeholders.mjs --build fake-build', (s) => stripDono(s) ?? appendFileSync(join(fakeBuild(s), 'index.html'), '<span class="pabip-dono">[DONO D-13] x</span>'), /placeholder \[DONO\] na saída/],
  // --- Guia, catálogo de erros e OpenAPI (subetapa 3.2) ---
  ['literals: valor da fonte com link § da seção errada (60 req/min → §6.5)', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nO detalhe aceita 60 req/min ([§6.5](/especificacao/rascunho/eixo-4/detalhe-do-evento#sec-6-5)).\n'), /"60 req\/min" aparece na fonte em §4\.1, mas a linha linka §6\.5/],
  ['literals: link para página da spec que não contém a seção do valor', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nPayload de até 1 MB ([Payload](/especificacao/rascunho/eixo-2/payload)).\n'), /"1 MB" aparece na fonte em §6\.1, mas a linha linka §4\.2, §4\.3, §4\.4/],
  ['literals: unidade por extenso divergente ("dois megabytes")', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nAceite até dois megabytes ([§6.1](/especificacao/rascunho/eixo-4/transporte#sec-6-1)).\n'), /valor "dois megabytes" não existe no PROTOCOLO\.md/],
  ['literals: por extenso sem link ("dez segundos")', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nO timeout é de dez segundos.\n'), /valor normativo \(dez segundos\) sem link/],
  ['literals: por extenso igual à fonte e na seção certa passa', null, (s) => {
    appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nTimeout de dez segundos e até 2 retries ([§6.1](/especificacao/rascunho/eixo-4/transporte#sec-6-1)); 50 requisições por minuto no detalhe ([§6.5](/especificacao/rascunho/eixo-4/detalhe-do-evento#sec-6-5)).\n');
    const r = run(s.site, 'check-literals.mjs');
    if (r.status !== 0) return `falhou: ${r.stderr}`;
  }],
  ['literals: valor do guia divergente do PDF (10 req/s)', 'check-literals.mjs', (s) => appendFileSync(join(s.site, 'content/docs/implementar/leituras-de-placa/passo-2-receber-batch.mdx'), '\nThroughput mínimo de 10 req/s ([§6.1](/especificacao/rascunho/eixo-4/transporte#sec-6-1)).\n'), /valor "10 req\/s" não existe no PROTOCOLO\.md/],
  ['normative: DEVE sem link § numa página do guia', 'check-normative.mjs', (s) => appendFileSync(join(s.site, 'content/docs/implementar/leituras-de-placa/checklist.mdx'), '\nO Ente Público DEVE persistir partnerName.\n'), /checklist\.mdx:\d+: afirmação normativa/],
  ['derive-errors: linha removida do catálogo gerado', 'derive-errors.mjs', (s) => edit(join(s.site, '.generated/spec/referencia/erros.md'), (t) => t.replace(/^\| `key_disabled` .*\n/m, '')), /type "key_disabled" citado no PROTOCOLO\.md \(L\d+\) ausente do catálogo/],
  ['derive-errors: type novo na fonte sem regenerar o catálogo', 'derive-errors.mjs', (s) => edit(join(s.dir, 'spec/PROTOCOLO.md'), (t) => once(t, '### 6.6 Separação', 'Erro `https://protocolo-nacional.dev/problems/batch_too_old` (422).\n\n### 6.6 Separação')), /type "batch_too_old" citado no PROTOCOLO\.md/],
  ['derive-errors: type inventado no catálogo', 'derive-errors.mjs', (s) => edit(join(s.site, '.generated/spec/referencia/erros.md'), (t) => t.replace(/^(\| `key_disabled` .*)$/m, '$1\n| `invented_type` | 418 | x | [3.2](../eixo-1/consumo.md#sec-3-2) |')), /catálogo tem type "invented_type" que a fonte não cita/],
  ['derive-errors: A-01 só avisa', null, (s) => {
    const r = run(s.site, 'derive-errors.mjs');
    if (r.status !== 0) return `falhou: ${r.stderr}`;
    if (!/A-01: o mesmo erro aparece como insufficient-scope e insufficient_scope/.test(r.stderr)) return 'aviso A-01 ausente';
  }],
  ['anchors: link de seção errado em página derivada', 'check-anchors.mjs', (s) => edit(join(s.site, '.generated/spec/referencia/erros.md'), (t) => once(t, '(../eixo-1/consumo.md#sec-3-2)', '(../eixo-1/consumo.md#sec-6-1)')), /referencia\/erros\.md: link .* para âncora inexistente/],
  ['openapi: x-protocol-version diferente do documento', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, 'x-protocol-version: v0.5', 'x-protocol-version: v0.6')), /x-protocol-version "v0\.6" ≠ rótulo do documento "v0\.5"/],
  ['openapi: escopo fora de §3.4', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, '**Escopo exigido:** `image-analytics:plate:read`', '**Escopo exigido:** `image-analytics:vehicle:read`')), /escopo "image-analytics:vehicle:read" do yaml não existe em §3\.4/],
  ['openapi: escopo da operação ≠ manifesto', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, '**Escopo exigido:** `image-analytics:plate:read`', '**Escopo exigido:** `sensor-node:camera:read`')), /GET \/image-analytics\/\{eventId\}: escopo exigido no yaml "sensor-node:camera:read" ≠ manifesto/],
  ['openapi: type de erro inexistente na fonte', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => t.replace(/problems\/payload_too_large/g, 'problems/payload_huge')), /type "payload_huge" do yaml não existe no PROTOCOLO\.md/],
  ['openapi: status do exemplo ≠ fonte', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, 'status: 413', 'status: 414')), /type payload_too_large com status 414; na fonte: 413/],
  ['openapi: grandeza divergente (2 MB)', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, 'Payload excede 1 MB.', 'Payload excede 2 MB.')), /grandeza "2 MB" do yaml não existe/],
  ['openapi: html de spec/openapi/ diverge do yaml', 'check-openapi.mjs', (s) => edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, 'summary: Recebe um batch de leituras de placa (webhook)', 'summary: Recebe um batch (webhook)')), /spec embutida em spec\/openapi\/.*\.html difere/],
  ['openapi: operação do yaml sem entrada no manifesto', 'check-openapi.mjs', (s) => edit(join(s.site, 'page-map.yaml'), (t) => once(t, '        - op: GET /sensor-nodes\n', '        - op: GET /sensor-nodez\n')), /GET \/sensor-nodes do yaml sem entrada em page-map\.yaml/],
  ['openapi --published: server não neutro (host de ente privado e localhost)', 'check-openapi.mjs --published pub', (s) => {
    mkdirSync(join(s.site, 'pub'));
    for (const f of ['pabip-recebendo-leituras-de-placa.openapi.yaml', 'pabip-recebendo-leituras-de-placa.html']) cpSync(join(s.dir, 'spec/openapi', f), join(s.site, 'pub', f));
    edit(join(s.site, 'pub/pabip-recebendo-leituras-de-placa.openapi.yaml'), (t) => once(t, '  - url: https://ente-privado.tld\n', '  - url: https://api.parceiro-exemplo.com.br\n  - url: http://localhost:8787/proxy\n'));
  }, /server não neutro https:\/\/api\.parceiro-exemplo\.com\.br[\s\S]*localhost/],
  ['openapi --published: serve.py publicado', 'check-openapi.mjs --published static/api', (s) => {
    execFileSync('node', ['scripts/build-api.mjs'], {cwd: s.site, stdio: 'pipe'});
    writeFileSync(join(s.site, 'static/api/serve.py'), '# proxy local\n');
  }, /serve\.py não pode ser publicado/],
  ['build-api: html com recurso externo não grava nada', 'build-api.mjs', (s) => rmSync(join(s.site, 'static/api'), {recursive: true, force: true}) ?? edit(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.html'), (t) => once(t, '</head>', '<script src="https://cdn.example.com/swagger.js"></script></head>')), /recurso externo https:\/\/cdn\.example\.com/, (s) => { try { readFileSync(join(s.site, 'static/api/pabip-recebendo-leituras-de-placa.html')); return 'static/api foi gravado apesar do erro'; } catch { return null; } }],
  ['build-api: cópia limpa passa e não altera spec/openapi/', null, (s) => {
    const before = readFileSync(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), 'utf8');
    const r = run(s.site, 'build-api.mjs');
    if (r.status !== 0) return `falhou: ${r.stderr}`;
    const p = run(s.site, 'check-openapi.mjs --published static/api');
    if (p.status !== 0) return `cópia reprovada: ${p.stderr}`;
    if (readFileSync(join(s.dir, 'spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml'), 'utf8') !== before) return 'spec/openapi/ foi alterado';
  }],
  // Revisão 3.2: exemplos JSON do guia × schemas do yaml × coerência entre exemplos.
  ['examples: JSON inválido no guia', 'check-guide-examples.mjs', (s) => edit(join(s.site, 'content/docs/implementar/leituras-de-placa/passo-2-receber-batch.mdx'), (t) => once(t, '"acceptedCount": 2\n}', '"acceptedCount": 2,\n}')), /JSON inválido/],
  ['examples: campo obrigatório ausente (schema do yaml)', 'check-guide-examples.mjs', (s) => edit(join(s.site, 'content/docs/implementar/leituras-de-placa/passo-3-detalhe.mdx'), (t) => once(t, '  "batchType": "plate",\n', '')), /não valida contra PlateEventDetail: \/ must have required property 'batchType'/],
  ['examples: address elidido no manifesto', 'check-guide-examples.mjs', (s) => edit(join(s.site, 'content/docs/implementar/leituras-de-placa/passo-4-sensor-node.mdx'), (t) => once(t, '        "neighborhood": "Centro",\n', '')), /SensorNodePage: \/items\/0\/address must have required property 'neighborhood'/],
  ['examples: mesmo nó com coordenadas diferentes', 'check-guide-examples.mjs', (s) => edit(join(s.site, 'content/docs/implementar/leituras-de-placa/passo-2-receber-batch.mdx'), (t) => once(t, '"latitude": -22.9035', '"latitude": -22.9528')), /nó b3f1c2a4-5d6e-4789-9012-3456789abcde em/],
  ['derive-errors: catálogo sem "com `type` este `type`"', null, (s) => (readFileSync(join(s.site, '.generated/spec/referencia/erros.md'), 'utf8').includes('com `type` este `type`') ? 'texto duplicado no catálogo' : null)],
  ['sync-brand: tokens.css diverge de tokens.json (nada copiado)', 'sync-brand.mjs', (s) => {
    unlinkSync(join(s.site, 'src/css/tokens.css'));
    edit(join(s.dir, 'marca/tokens.css'), (t) => once(t, '--color-verde-no: #1B6B44;', '--color-verde-no: #009C3B;'));
  }, /divergência em --color-verde-no/, (s) => { try { readFileSync(join(s.site, 'src/css/tokens.css')); return 'tokens.css foi copiado apesar do erro'; } catch { return null; } }],
  ['sync-brand: token só no tokens.css', 'sync-brand.mjs', (s) => edit(join(s.dir, 'marca/tokens.css'), (t) => once(t, '--space-12: 48px;', '--space-12: 48px;\n  --color-azul: #0000FF;')), /tokens\.css tem --color-azul mas tokens\.json não/],
  ['sync-brand: fonte vendorizada ausente', 'sync-brand.mjs', (s) => unlinkSync(join(s.site, 'static/fonts/poppins-latin-600-normal.woff2')), /fonte não vendorizada: static\/fonts\/poppins-latin-600-normal\.woff2/],
  // --- Fase 4: .md gêmeos, llms.txt, llms-full.txt ---
  ['llms controle: build-llms + check-llms passam no sandbox', null, (s) => {
    buildLlms(s);
    const r = run(s.site, LLMS);
    if (r.status !== 0) return `falhou: ${r.stderr}`;
    const md = readFileSync(join(s.site, 'fake-llms/docs/sobre/por-que-pabip.md'), 'utf8');
    if (!md.includes('art. 144') || !md.includes('início do trecho literal')) return 'trecho do PROTOCOLO.md não foi resolvido inline';
  }],
  ['llms: página HTML sem .md gêmeo', LLMS, (s) => unlinkSync(join(buildLlms(s), 'docs/faq.md')), /página HTML sem \.md gêmeo: \/docs\/faq/],
  ['llms: página HTML nova (fora do manifesto) sem .md', LLMS, (s) => {
    const b = buildLlms(s);
    mkdirSync(join(b, 'docs/nova'), {recursive: true});
    writeFileSync(join(b, 'docs/nova/index.html'), '<html><body><article><h1>Nova</h1></article></body></html>');
  }, /página HTML sem \.md gêmeo: \/docs\/nova\//],
  ['llms: .md órfão (sem HTML)', LLMS, (s) => writeFileSync(join(buildLlms(s), 'docs/orfa.md'), '---\ntitle: x\n---\n'), /\.md sem página HTML correspondente: \/docs\/orfa\.md/],
  ['llms: llms.txt sem uma página', LLMS, (s) => edit(join(buildLlms(s), 'llms.txt'), (t) => t.replace(/\n- \[[^\n]*\(\/especificacao\/rascunho\/eixo-1\/escopos\.md\)[^\n]*/, '')), /llms\.txt não lista \/especificacao\/rascunho\/eixo-1\/escopos\.md/],
  ['llms: llms.txt lista página inexistente', LLMS, (s) => appendFileSync(join(buildLlms(s), 'llms.txt'), '\n- [Fantasma](/docs/fantasma.md)\n'), /lista página inexistente: \/docs\/fantasma\.md/],
  ['llms: llms-full.txt perde um DEVE', LLMS, (s) => edit(join(buildLlms(s), 'llms-full.txt'), (t) => t.replace(/(?<![\p{L}])DEVE(?![\p{L}])/u, 'deve')), /llms-full\.txt: forma "DEVE": fonte 36 ≠ llms-full 35/],
  ['llms: .md gêmeo da spec com forma normativa a mais', LLMS, (s) => appendFileSync(join(buildLlms(s), 'especificacao/rascunho/eixo-1/escopos.md'), '\nO cliente PODEM tudo.\n'), /\.md gêmeos \(Rascunho\): forma "PODEM": fonte 0 ≠ \.md 1/],
  ['llms (Fase 6): .md gêmeo da v0.4 (Atual) com forma normativa a mais', LLMS, (s) => appendFileSync(join(buildLlms(s), 'especificacao/v0.4/eixo-1/escopos.md'), '\nO cliente PODEM tudo.\n'), /\.md gêmeos: forma "PODEM": fonte 0 ≠ \.md 1[\s\S]*\.md gêmeos \(v0\.4\): forma "PODEM"/],
  ['llms: trecho literal alterado no .md editorial muda a contagem', LLMS, (s) => edit(join(buildLlms(s), 'docs/sobre/arquitetura.md'), (t) => once(t, '<!-- fim do trecho literal de PROTOCOLO.md -->', 'O ente DEVE algo.\n<!-- fim do trecho literal de PROTOCOLO.md -->')), /\.md gêmeos: forma "DEVE": fonte 36 ≠ \.md 37/],
  ['llms: norma nova no .md editorial (sem link §)', LLMS, (s) => appendFileSync(join(buildLlms(s), 'docs/introducao.md'), '\nO ente público DEVERIA validar tudo.\n'), /\/docs\/introducao\.md:\d+: afirmação normativa/],
  ['llms: componente desconhecido vira resíduo JSX', LLMS, (s) => { appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\n<Tooltip tip="x">texto</Tooltip>\n'); buildLlms(s); }, /\/docs\/faq\.md: resíduo JSX\/MDX — L\d+: tag JSX/],
  ['llms: export MDX vira resíduo', LLMS, (s) => { appendFileSync(join(s.site, 'content/docs/faq.mdx'), '\nexport const x = 1;\n'); buildLlms(s); }, /resíduo JSX\/MDX — L\d+: import\/export MDX/],
  ['llms: <Card restante no .md', LLMS, (s) => appendFileSync(join(buildLlms(s), 'docs/faq.md'), '\n<Card title="x" href="/docs/faq">y</Card>\n'), /tag JSX/],
  ['llms: sem a linha de índice', LLMS, (s) => edit(join(buildLlms(s), 'docs/faq.md'), (t) => t.replace(/> Índice completo[^\n]*\n/, '')), /\/docs\/faq\.md: sem front matter ou sem a linha de índice/],
  ['llms (revisão): llms-full perde um parágrafo sem norma', LLMS, (s) => edit(join(buildLlms(s), 'llms-full.txt'), (t) => once(t, 'Pense no TCP/IP', 'Pense no X')), /llms-full\.txt não contém o corpo integral de/],
  ['llms (revisão): link interno quebrado num .md', LLMS, (s) => appendFileSync(join(buildLlms(s), 'docs/faq.md'), '\nVeja [isto](/docs/nao-existe.md).\n'), /\/docs\/faq\.md: link interno sem destino no build: \/docs\/nao-existe\.md/],
  ['llms: [DONO] em .md de release', LLMS, (s) => appendFileSync(join(buildLlms(s), 'docs/faq.md'), '\n[DONO D-11] texto\n'), /placeholder \[DONO\] em build de release/],
  ['llms: <Dono> omitido em release e visível em rascunho', null, (s) => {
    edit(join(s.site, 'content/docs/faq.mdx'), (t) => t + '\nTexto <Dono id="D-11">adotantes reais</Dono> aqui.\n');
    const b = buildLlms(s);
    const rel = readFileSync(join(b, 'docs/faq.md'), 'utf8');
    if (/DONO|adotantes reais/.test(rel)) return '<Dono> vazou no .md de release';
    buildLlms(s, {PABIP_DRAFT: '1'});
    if (!readFileSync(join(b, 'docs/faq.md'), 'utf8').includes('[DONO D-11] adotantes reais')) return '<Dono> ausente no .md de rascunho';
  }],
  ['llms: link relativo sem página falha o build-llms', 'build-llms.mjs --build fake-llms', (s) => {
    llmsBase(s);
    appendFileSync(join(s.site, '.generated/spec/eixo-1/escopos.md'), '\nVer [x](./nao-existe.md).\n');
  }, /link relativo sem página: \.\/nao-existe\.md/],
  ['llms: trecho importado ausente falha o build-llms', 'build-llms.mjs --build fake-llms', (s) => {
    llmsBase(s);
    unlinkSync(join(s.site, 'content/docs/_protocolo/escopo-tecnico.md'));
  }, /trecho importado ausente/],
  ['llms: conversão — Steps numerados, Card com link .md, admonition em alerta, CodeGroup rotulado', null, (s) => {
    const b = buildLlms(s);
    const p1 = readFileSync(join(b, 'docs/implementar/leituras-de-placa/passo-1-autenticacao.md'), 'utf8');
    const want = ['1. **Emita a key do Ente Privado**', '4. **Exija o header de versão**', '> **[Escopos](/especificacao/rascunho/eixo-1/escopos.md)**', '**cURL**', '](/especificacao/rascunho/eixo-1/modelo-unico.md#sec-3-1)'];
    const miss = want.filter((w) => !p1.includes(w));
    const p2 = readFileSync(join(b, 'docs/implementar/leituras-de-placa/passo-2-receber-batch.md'), 'utf8');
    if (!p2.includes('> [!NOTE]\n> **Persista o partnerName**')) miss.push('admonition com título');
    const sw = readFileSync(join(b, 'docs/ferramentas/swagger-ui.md'), 'utf8');
    if (!sw.includes('[Baixar OpenAPI (.yaml)](/api/pabip-recebendo-leituras-de-placa.openapi.yaml)')) miss.push('ApiEmbed');
    const esc = readFileSync(join(b, 'especificacao/rascunho/eixo-1/escopos.md'), 'utf8');
    if (/\{#sec-/.test(esc) || !esc.includes('](/especificacao/rascunho/eixo-1/modelo-unico.md#sec-3-1)')) miss.push('spec: {#id} ou link relativo');
    if (miss.length) return `faltou: ${miss.join(' | ')}`;
  }],
  // --- Fase 5: Adotantes, Comunidade, Marca, modos de build ---
  // As decisões <Dono> do conteúdo atual já foram resolvidas: o caso injeta uma pendente no sandbox.
  ['release: <Dono> pendente bloqueia o check-placeholders', 'check-placeholders.mjs', (s) => appendFileSync(join(s.site, 'content/adotantes/index.mdx'), '\n<Dono id="D-99">decisão pendente de teste</Dono>\n'), /content\/adotantes\/index\.mdx:\d+: placeholder <Dono> pendente/],
  ['rascunho: conteúdo atual passa com PABIP_DRAFT=1', null, (s) => {
    const r = spawnSync('node', ['scripts/check-placeholders.mjs'], {cwd: s.site, encoding: 'utf8', env: {...process.env, PABIP_DRAFT: '1'}});
    if (r.status !== 0) return `falhou em modo rascunho: ${r.stderr}`;
    if (!/modo rascunho/.test(r.stdout + r.stderr)) return 'sem a indicação de modo rascunho';
  }],
  ['build:release recusa PABIP_DRAFT=1', null, (s) => {
    const r = spawnSync('node', ['scripts/build.mjs', '--release'], {cwd: s.site, encoding: 'utf8', env: {...process.env, PABIP_DRAFT: '1'}});
    if (r.status === 0 || !/não aceita PABIP_DRAFT=1/.test(r.stderr)) return `não recusou: ${r.status} ${r.stderr}`;
  }],
  ['coverage: entrada editorial "registrado" (tautológica) é erro', 'check-coverage.mjs', (s) => edit(join(s.site, 'page-map.yaml'), (t) => once(t, 'status: publicado    # Fase 5 (aba Comunidade)', 'status: registrado')), /\[comunidade-governanca\] status "registrado": toda entrada editorial precisa estar "publicado"/],
  ['coverage: Governança aberta alterada no trecho literal', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/comunidade/_protocolo/governanca-aberta.md'), (t) => once(t, 'sem pedir permissão', 'mediante cadastro')), /perda\/alteração em "Governança aberta"/],
  ['coverage: Governança aberta sem import na página', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/comunidade/governanca.mdx'), (t) => once(t, "import GovernancaAberta from './_protocolo/governanca-aberta.md';\n", '')), /"Governança aberta" deve ser importado exatamente 1 vez/],
  ['coverage: Governança aberta sob outro cabeçalho', 'check-coverage.mjs', (s) => edit(join(s.site, 'content/comunidade/governanca.mdx'), (t) => once(t, '## Governança aberta\n', '## Como governamos\n')), /deve vir logo após o cabeçalho "## Governança aberta"/],
  ['normative: DEVE sem link § na Comunidade', 'check-normative.mjs', (s) => appendFileSync(join(s.site, 'content/comunidade/contribuir.mdx'), '\nToda contribuição DEVE ter issue.\n'), /comunidade\/contribuir\.mdx:\d+: afirmação normativa/],
  ['llms: llms-full sem a Comunidade perde a Governança aberta', LLMS, (s) => {
    const b = buildLlms(s);
    edit(join(b, 'llms-full.txt'), (t) => t.split('\n---\n').filter((c) => !c.includes('Fonte: [/comunidade/governanca.md]')).join('\n---\n'));
  }, /llms-full\.txt não contém o trecho "Governança aberta" do PROTOCOLO\.md/],
  ['llms: trecho literal da Governança alterado no .md muda a contagem', LLMS, (s) => edit(join(buildLlms(s), 'comunidade/governanca.md'), (t) => once(t, 'sem pedir permissão.', 'sem pedir permissão. O ente DEVE avisar.')), /\.md gêmeos: forma "DEVE": fonte 36 ≠ \.md 37/],
  ['llms: conversão Fase 5 — selos, galeria de logos, paleta e escala dos tokens', null, (s) => {
    const b = buildLlms(s);
    const miss = [];
    const selos = readFileSync(join(b, 'adotantes/selos.md'), 'utf8');
    if (!selos.includes('- **⌁ PABIP · Compatível** — `video-live`') || !selos.includes('- **⌁ Signatário do PABIP**')) miss.push('Selo');
    const logo = readFileSync(join(b, 'comunidade/marca/logo.md'), 'utf8');
    if (!logo.includes('- [`simbolo-negativo.svg`](/marca/logo/simbolo-negativo.svg)')) miss.push('LogoGallery');
    const cores = readFileSync(join(b, 'comunidade/marca/cores-e-tipografia.md'), 'utf8');
    const tok = JSON.parse(readFileSync(join(s.dir, 'marca/tokens.json'), 'utf8'));
    if (!cores.includes(`| \`verde-no\` | \`${tok.color['verde-no']}\` |`)) miss.push('Paleta (tokens.json)');
    if (!cores.includes(`| \`h1\` | ${tok.fontSize.h1} | ${tok.lineHeight.h1} |`)) miss.push('EscalaTipografica');
    const full = readFileSync(join(b, 'llms-full.txt'), 'utf8');
    if (!full.includes('Fonte: [/comunidade/governanca.md]') || full.includes('Fonte: [/adotantes/')) miss.push('llms-full: Comunidade dentro, Adotantes fora');
    if (/DONO/.test(selos + logo + full)) miss.push('[DONO] vazou em release');
    if (miss.length) return `faltou: ${miss.join(' | ')}`;
  }],
  ['llms: paleta do .md acompanha tokens.json (sem hex fixo no conteúdo)', null, (s) => {
    edit(join(s.dir, 'marca/tokens.json'), (t) => once(t, '"nevoa": "#EEF2EE"', '"nevoa": "#EEF2EF"'));
    const b = buildLlms(s);
    if (!readFileSync(join(b, 'comunidade/marca/cores-e-tipografia.md'), 'utf8').includes('`#EEF2EF`')) return 'a paleta do .md não veio de marca/tokens.json';
  }],
  // --- Fase 6: snapshot v0.4 (prova de origem, sem edição à mão, checks sobre o snapshot) e merge_title.
  ['snapshots: controle — snapshot v0.4 íntegro passa', null, (s) => {
    const r = run(s.site, 'check-snapshots.mjs');
    return r.status === 0 && /v0\.4 \(2[56]\/26/.test(r.stdout) ? null : `check-snapshots falhou no controle:\n${r.stdout}${r.stderr}`;
  }],
  ['snapshots: fonte congelada alterada (sha256 não bate)', 'check-snapshots.mjs', (s) => appendFileSync(join(s.site, 'spec_versioned_docs/version-v0.4/_fonte/PROTOCOLO.md'), '\nlinha nova\n'), /não bate com o sha256/],
  ['snapshots: página do snapshot editada à mão', 'check-snapshots.mjs', (s) => edit(join(s.site, 'spec_versioned_docs/version-v0.4/eixo-1/escopos.md'), (t) => once(t, 'Escopos vinculam-se', 'Escopos ligam-se')), /difere da regeneração[\s\S]*perda\/alteração/],
  ['snapshots: DEVE removido do snapshot (check-normative no snapshot)', 'check-snapshots.mjs', (s) => edit(join(s.site, 'spec_versioned_docs/version-v0.4/eixo-1/escopos.md'), (t) => t.replace(/(?<![\p{L}])DEVE(?![\p{L}])/u, 'deve')), /check-normative \[snapshot v0\.4\]\] ERRO: forma "DEVE"/],
  ['snapshots: âncora quebrada no snapshot (check-anchors no snapshot)', 'check-snapshots.mjs', (s) => edit(join(s.site, 'spec_versioned_docs/version-v0.4/transversais/slo.md'), (t) => t.replace(/#sec-5-4\)/, '#sec-9-9)')), /check-anchors \[snapshot v0\.4\]\] ERRO: .*sec-9-9/],
  ['snapshots: página órfã no snapshot', 'check-snapshots.mjs', (s) => writeFileSync(join(s.site, 'spec_versioned_docs/version-v0.4/extra.md'), '# x\n'), /página órfã no snapshot: extra\.md/],
  ['snapshots: a mudança na fonte atual não altera o snapshot (Rascunho muda, v0.4 fica)', null, (s) => {
    appendFileSync(join(s.dir, 'spec/PROTOCOLO.md'), '\n');
    const r = run(s.site, 'check-snapshots.mjs');
    return r.status === 0 && /PROTOCOLO\.md atual já mudou/.test(r.stdout) ? null : `esperava snapshot íntegro e aviso de fonte alterada:\n${r.stdout}${r.stderr}`;
  }],
  ['snapshot-version: versão congelada não é regravada sem --force', `snapshot-version.mjs ${CUR}`, (s) => { const r = run(s.site, `snapshot-version.mjs ${CUR}`); if (r.status !== 0) throw new Error(r.stderr); }, /já existe \(versões são congeladas\)/],
  ['snapshot-version: versão que o cabeçalho do PROTOCOLO.md não declara', 'snapshot-version.mjs v9.9', () => {}, /não declara v9\.9/],
  ['snapshot-version: --force regrava idêntico (determinístico, exceto nada)', null, (s) => {
    const first = run(s.site, `snapshot-version.mjs ${CUR}`);
    if (first.status !== 0) return first.stderr;
    const before = execFileSync('sh', ['-c', 'find spec_versioned_docs spec_versioned_sidebars spec_versions.json -type f | sort | xargs shasum'], {cwd: s.site, encoding: 'utf8'});
    const r = run(s.site, `snapshot-version.mjs ${CUR} --force`);
    if (r.status !== 0) return r.stderr;
    const after = execFileSync('sh', ['-c', 'find spec_versioned_docs spec_versioned_sidebars spec_versions.json -type f | sort | xargs shasum'], {cwd: s.site, encoding: 'utf8'});
    return before === after ? null : `snapshot regravado difere:\n${before}\n---\n${after}`;
  }],
  ['merge_title: título diferente do cabeçalho é recusado pelo split', 'split-protocolo.mjs', (s) => edit(join(s.site, 'page-map.yaml'), (t) => once(t, 'title: Endpoint de detalhe de evento', 'title: Detalhe')), /merge_title exige/],
  ['merge_title: H1 duplicado reintroduzido numa página merge_title quebra a cobertura', 'check-coverage.mjs', (s) => edit(join(s.site, '.generated/spec/eixo-4/detalhe-do-evento.md'), (t) => once(t, '\n\n## 6.5', '\n\n# Endpoint de detalhe de evento\n\n## 6.5')), /irreconhecível/],
];

let failed = 0;
for (const [name, script, inject, expect, post] of cases) {
  const s = sandbox();
  let problem;
  try {
    const res = inject(s);
    if (script) {
      const r = run(s.site, script);
      const out = r.stdout + r.stderr;
      if (r.status === 0) problem = 'o check PASSOU com o defeito';
      else if (expect && !expect.test(out)) problem = `falhou sem a mensagem esperada ${expect}:\n${out}`;
      else if (post) problem = post(s);
    } else problem = res;
  } catch (e) {
    problem = e.message;
  } finally {
    rmSync(s.dir, {recursive: true, force: true});
  }
  if (problem) failed++;
  console.log(`${problem ? 'FALHA' : 'ok   '} ${name}${problem ? ` — ${problem}` : ''}`);
}
console.log(failed ? `[negativos] ${failed} caso(s) com problema` : `[negativos] ${cases.length}/${cases.length} casos ok`);
process.exit(failed ? 1 : 0);
