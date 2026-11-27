// OpenAPI de leituras de placa (subetapa 3.2; doc 03 §4.4; D-09).
// - leitura do yaml de spec/openapi/ (fonte; nunca alterado);
// - cópia publicada: `servers` só com placeholders neutros (sem o host de um
//   ente privado específico nem o proxy local de spec/openapi/serve.py);
// - html do Swagger UI com a spec embutida trocada pela cópia saneada;
// - corpo Markdown da página da spec "OpenAPI · Leituras de placa".
import {readFileSync} from 'node:fs';
import {posix, resolve} from 'node:path';
import yaml from 'js-yaml';
import {SITE_DIR} from './page-map.mjs';
import {countNormative} from './normative.mjs';

export const NEUTRAL_SERVERS = [
  {url: 'https://ente-publico.tld', description: 'Endpoint que VOCÊ (Ente Público) expõe. Substitua pelo host real do seu serviço receptor de eventos.'},
  {url: 'https://ente-privado.tld', description: 'Endpoint do ENTE PRIVADO que você consome (detalhe de evento e sensor nodes). Substitua pelo host do parceiro.'},
];
const ALLOWED_HOSTS = new Set(NEUTRAL_SERVERS.map((s) => new URL(s.url).host));

export function openapiConfig(manifest) {
  const page = manifest.pages.find((p) => p.derived === 'openapi');
  if (!page?.openapi) throw new Error('page-map.yaml: página derived: openapi sem bloco `openapi`');
  const c = page.openapi;
  return {
    page,
    ...c,
    yamlPath: resolve(SITE_DIR, c.file),
    htmlPath: resolve(SITE_DIR, c.html),
    yamlName: posix.basename(c.file),
    htmlName: posix.basename(c.html),
  };
}

export const readSpecText = (cfg) => readFileSync(cfg.yamlPath, 'utf8');
export const readHtmlText = (cfg) => readFileSync(cfg.htmlPath, 'utf8');

/** Troca o bloco `servers:` de topo do yaml (texto) pelos placeholders neutros. */
export function sanitizeYamlText(text) {
  const lines = text.split('\n');
  const a = lines.findIndex((l) => /^servers:\s*$/.test(l));
  if (a < 0) throw new Error('openapi: bloco servers: não encontrado');
  let b = a + 1;
  while (b < lines.length && !/^[A-Za-z#]/.test(lines[b])) b++;
  // b = próxima chave de topo (ou comentário de topo); preserva a linha em branco anterior
  while (b > a + 1 && lines[b - 1].trim() === '') b--;
  const block = [
    'servers:',
    '  # Cópia publicada pelo site (D-09): só placeholders neutros. A fonte em',
    '  # spec/openapi/ mantém seus servers originais para uso local.',
    ...NEUTRAL_SERVERS.flatMap((s) => [`  - url: ${s.url}`, '    description: >-', `      ${s.description}`]),
  ];
  return [...lines.slice(0, a), ...block, ...lines.slice(b)].join('\n');
}

const SPEC_SCRIPT = /(<script id="pabip-spec" type="application\/json">)([\s\S]*?)(<\/script>)/;

export function embeddedSpec(html) {
  const m = html.match(SPEC_SCRIPT);
  if (!m) throw new Error('openapi: <script id="pabip-spec"> não encontrado no html');
  return JSON.parse(m[2]);
}

/** html com a spec embutida substituída (JSON escapado para <script>). */
export function htmlWithSpec(html, spec) {
  const json = JSON.stringify(spec, null, 2).replace(/<\//g, '<\\/');
  if (!SPEC_SCRIPT.test(html)) throw new Error('openapi: <script id="pabip-spec"> não encontrado no html');
  return html.replace(SPEC_SCRIPT, (_, a, __, c) => `${a}${json}${c}`);
}

/** Problemas de neutralidade/autocontenção numa cópia publicada (lista vazia = ok). */
export function publishedProblems(yamlText, htmlText) {
  const out = [];
  const spec = yaml.load(yamlText);
  for (const s of spec.servers ?? []) if (!ALLOWED_HOSTS.has(new URL(s.url).host)) out.push(`yaml: server não neutro ${s.url}`);
  const emb = embeddedSpec(htmlText);
  for (const s of emb.servers ?? []) if (!ALLOWED_HOSTS.has(new URL(s.url).host)) out.push(`html: server não neutro ${s.url}`);
  if (JSON.stringify(emb) !== JSON.stringify(spec)) out.push('html: spec embutida difere do yaml publicado');
  // No html, só a spec embutida (o bundle do Swagger UI cita "localhost" no próprio código).
  for (const [name, t] of [['yaml', yamlText], ['html', JSON.stringify(emb)]]) {
    if (/localhost|127\.0\.0\.1|serve\.py/i.test(t)) out.push(`${name}: referência a proxy/servidor local (localhost/serve.py)`);
    if (/integrations\.gabriel|gabriel\.com\.br/i.test(t)) out.push(`${name}: host de ente privado específico`);
  }
  // recursos carregados pelo navegador: só data:/inline
  for (const m of htmlText.matchAll(/<(script|img|iframe|source|link)\b[^>]*?\s(?:src|href)=["']?([^"'\s>]+)/gi))
    if (/^(https?:)?\/\//i.test(m[2])) out.push(`html: recurso externo ${m[2].slice(0, 80)}`);
  for (const m of htmlText.matchAll(/@import\s+(?:url\()?['"]?(https?:\/\/[^'")\s]+)/gi)) out.push(`html: @import externo ${m[1]}`);
  if (!/validatorUrl:\s*null/.test(htmlText)) out.push('html: validatorUrl do Swagger UI não está desligado (chamaria validator.swagger.io)');
  return out;
}

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
export function operations(spec) {
  const ops = [];
  for (const [path, item] of Object.entries(spec.paths ?? {}))
    for (const m of METHODS) if (item[m]) ops.push({method: m.toUpperCase(), path, op: item[m], key: `${m.toUpperCase()} ${path}`});
  return ops;
}

/** Escopo citado na descrição da operação ("**Escopo exigido:** `x`"). */
export const opScope = (op) => (op.description ?? '').match(/Escopo exigido:\*\*\s*`([^`]+)`/)?.[1] ?? null;

/** Corpo Markdown da página da spec (gerado; .md CommonMark). */
export function openapiMarkdown(cfg, linkTo, titles) {
  const spec = yaml.load(sanitizeYamlText(readSpecText(cfg)));
  const byKey = new Map(operations(spec).map((o) => [o.key, o]));
  const plain = (s) => {
    const t = (s ?? '').replace(/\s+/g, ' ').trim();
    return Object.values(countNormative(t)).some(Boolean) ? '' : t.replace(/\|/g, '\\|');
  };
  const out = [
    `Referência gerada a partir de \`spec/openapi/${cfg.yamlName}\` (OpenAPI ${spec.openapi}, \`x-protocol-version: ${spec.info['x-protocol-version']}\`, \`X-API-Version: ${spec.info.version}\`). Ela descreve, na ótica do **Ente Público**, os endpoints do perfil \`image-analytics-plates\`: o webhook que você expõe e os endpoints opcionais do Ente Privado que você consome.`,
    '',
    'Esta página é **informativa**: o contrato normativo está nas seções linkadas em cada linha. Em caso de diferença, vale a Especificação.',
    '',
    '| Método e caminho | Quem expõe | Escopo | Respostas | Resumo | Seções |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const e of cfg.endpoints) {
    const o = byKey.get(e.op);
    if (!o) throw new Error(`openapi: operação do manifesto ausente no yaml: ${e.op}`);
    const codes = Object.keys(o.op.responses ?? {}).join(', ');
    const secs = e.sections.map((n) => `[${titles.get(n) ?? n}](${linkTo(n)})`).join(' · ');
    out.push(`| \`${e.op}\` | ${e.exposes} | \`${e.scope}\` | ${codes} | ${plain(o.op.summary)} | ${secs} |`);
  }
  const schemas = Object.keys(spec.components?.schemas ?? {});
  out.push(
    '',
    `Schemas: ${schemas.map((s) => `\`${s}\``).join(', ')}. Os erros usam \`ProblemDetails\`; a lista completa de \`type\` está no [Catálogo de erros](./erros.md).`,
    '',
    '## Usar a referência',
    '',
    `- Navegue e experimente as operações no [Swagger UI](/docs/ferramentas/swagger-ui).`,
    `- [Baixe o arquivo OpenAPI (.yaml)](pathname:///api/${cfg.yamlName}) para gerar clientes ou validar payloads.`,
    `- A cópia publicada traz em \`servers\` apenas os placeholders \`${NEUTRAL_SERVERS.map((s) => new URL(s.url).host).join('` e `')}\`: troque pelo host real de cada parte.`,
    '',
    'Os eixos de Vídeo e Contrapartida ainda não têm arquivo OpenAPI publicado.',
  );
  return out.join('\n');
}
