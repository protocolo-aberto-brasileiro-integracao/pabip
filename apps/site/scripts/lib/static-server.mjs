// Servidor estático local para QA/PDF (Fase 6). Serve site/build como um host
// estático comum: compressão gzip (como qualquer CDN/servidor de produção faria —
// o `docusaurus serve` não comprime), rotas sem extensão → .html ou /index.html,
// 404 → 404.html. Só escuta em localhost; nada é publicado.
import {createServer} from 'node:http';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {extname, join, normalize} from 'node:path';
import {gzipSync} from 'node:zlib';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml',
  '.yaml': 'application/yaml; charset=utf-8', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json',
};
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|xml|yaml|manifest)|image\/svg)/;

export function startStaticServer(root, port, {gzip = true} = {}) {
  const cache = new Map();
  const resolveFile = (pathname) => {
    const p = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
    const base = join(root, p);
    if (!base.startsWith(root)) return null;
    for (const f of [base, `${base}.html`, join(base, 'index.html')]) if (existsSync(f) && statSync(f).isFile()) return f;
    return null;
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let file = resolveFile(url.pathname);
    let status = 200;
    if (!file) { file = join(root, '404.html'); status = 404; }
    const type = TYPES[extname(file)] ?? 'application/octet-stream';
    let body = readFileSync(file);
    const headers = {'Content-Type': type, 'Cache-Control': 'no-cache'};
    if (gzip && COMPRESSIBLE.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
      if (!cache.has(file)) cache.set(file, gzipSync(body, {level: 9}));
      body = cache.get(file);
      headers['Content-Encoding'] = 'gzip';
      headers.Vary = 'Accept-Encoding';
    }
    headers['Content-Length'] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  });
  return new Promise((resolve) => server.listen(port, 'localhost', () => resolve(server)));
}
