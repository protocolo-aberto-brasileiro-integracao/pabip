// check-guide-examples (revisão 3.2): os exemplos JSON do guia "Receber leituras
// de placa" precisam (1) ser JSON válido, (2) validar contra o schema do yaml de
// spec/openapi/ indicado pelo título do bloco e (3) ser coerentes entre si: o mesmo
// sensorNodeId tem as mesmas coordenadas em todo o guia (§6.3: lat/long são "WGS84 do nó").
import {readFileSync, readdirSync} from 'node:fs';
import {join, relative} from 'node:path';
import yaml from 'js-yaml';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import {SITE_DIR} from './lib/page-map.mjs';
import {reporter} from './lib/check-util.mjs';

const r = reporter('check-guide-examples');
const DIR = join(SITE_DIR, 'content/docs/implementar/leituras-de-placa');
const YAML = join(SITE_DIR, '../../spec/openapi/pabip-recebendo-leituras-de-placa.openapi.yaml');
// título do bloco → schema (components.schemas); null = só parse (exemplo elidido).
const SCHEMAS = {
  'passo-1-autenticacao.mdx|Resposta 401 (Problem Details)': 'ProblemDetails',
  'passo-2-receber-batch.mdx|batch.json': null,
  'passo-2-receber-batch.mdx|Um item de events': 'PlateEvent',
  'passo-2-receber-batch.mdx|Corpo da resposta 202': 'BatchAccepted',
  'passo-3-detalhe.mdx|Resposta 200': 'PlateEventDetail',
  'passo-4-sensor-node.mdx|Resposta 200': 'SensorNode',
  'passo-4-sensor-node.mdx|Resposta 200 (envelope paginado)': 'SensorNodePage',
};

const spec = yaml.load(readFileSync(YAML, 'utf8'));
const defs = JSON.parse(JSON.stringify(spec.components.schemas).replaceAll('#/components/schemas/', '#/definitions/'));
const ajv = new Ajv({strict: false, allErrors: true});
addFormats(ajv);

const coords = new Map(); // nodeId → {lat, lon, where}
const note = (id, lat, lon, where) => {
  if (id == null || lat == null) return;
  const prev = coords.get(id);
  if (!prev) coords.set(id, {lat, lon, where});
  else if (prev.lat !== lat || prev.lon !== lon) r.error(`${where}: nó ${id} em (${lat}, ${lon}), mas em ${prev.where} está em (${prev.lat}, ${prev.lon})`);
};

let n = 0;
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.mdx')).sort()) {
  const text = readFileSync(join(DIR, f), 'utf8');
  for (const m of text.matchAll(/```json(?: title="([^"]*)")?\n([\s\S]*?)```/g)) {
    const key = `${f}|${m[1] ?? ''}`;
    const where = `${relative(SITE_DIR, join(DIR, f))} «${m[1] ?? ''}»`;
    n++;
    let data;
    try {
      data = JSON.parse(m[2].replace(/\[ \.\.\. \]/g, '[]'));
    } catch (e) {
      r.error(`${where}: JSON inválido (${e.message})`);
      continue;
    }
    if (!(key in SCHEMAS)) {
      r.error(`${where}: bloco JSON sem schema mapeado neste check`);
      continue;
    }
    const name = SCHEMAS[key];
    if (name) {
      if (!defs[name]) r.error(`${where}: schema ${name} não existe no yaml`);
      else {
        const v = ajv.compile({definitions: defs, $ref: `#/definitions/${name}`});
        if (!v(data)) r.error(`${where}: não valida contra ${name}: ${v.errors.map((e) => `${e.instancePath || '/'} ${e.message}`).join('; ')}`);
      }
    }
    note(data.sensorNodeId, data.latitude, data.longitude, where);
    for (const it of [data, ...(data.items ?? [])]) if (it.nodeType) note(it.id, it.latitude, it.longitude, where);
  }
}
r.finish(`${n} exemplos JSON do guia válidos e coerentes com o yaml`);
