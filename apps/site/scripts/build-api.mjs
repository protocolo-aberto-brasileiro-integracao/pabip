// build-api (subetapa 3.2; doc 03 §4.4 item 1; D-09): copia o OpenAPI e o
// Swagger UI de spec/openapi/ para static/api/ (servidos em /api/), alterando SÓ a
// cópia: `servers` passa a ter apenas os placeholders neutros
// ente-publico.tld / ente-privado.tld (sem host de um ente privado específico
// nem o proxy local), e o html recebe a spec saneada no lugar da embutida.
// spec/openapi/serve.py NÃO é publicado. A fonte em spec/openapi/ nunca é alterada.
// Valida a saída antes de gravar (troca atômica da pasta).
import {existsSync, mkdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import yaml from 'js-yaml';
import {SITE_DIR, loadManifest} from './lib/page-map.mjs';
import {htmlWithSpec, openapiConfig, publishedProblems, readHtmlText, readSpecText, sanitizeYamlText} from './lib/openapi.mjs';

const OUT = join(SITE_DIR, 'static', 'api');
const cfg = openapiConfig(loadManifest());
const y = sanitizeYamlText(readSpecText(cfg));
const h = htmlWithSpec(readHtmlText(cfg), yaml.load(y));
const problems = publishedProblems(y, h);
if (problems.length) {
  console.error(`[build-api] FALHOU (nada foi gravado):\n${problems.join('\n')}`);
  process.exit(1);
}
const tmp = `${OUT}.tmp-${process.pid}`;
const old = `${OUT}.old-${process.pid}`;
rmSync(tmp, {recursive: true, force: true});
mkdirSync(tmp, {recursive: true});
writeFileSync(join(tmp, cfg.yamlName), y);
writeFileSync(join(tmp, cfg.htmlName), h);
if (existsSync(OUT)) renameSync(OUT, old);
renameSync(tmp, OUT);
rmSync(old, {recursive: true, force: true});
console.log(`[build-api] static/api/: ${cfg.yamlName} e ${cfg.htmlName} (servers neutros; serve.py não publicado)`);
