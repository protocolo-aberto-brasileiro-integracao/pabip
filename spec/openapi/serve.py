#!/usr/bin/env python3
"""Servidor local para o Swagger UI do PABIP.

A API do Ente Privado (https://integrations.gabriel.com.br) não responde ao
preflight CORS (OPTIONS → 404, sem headers Access-Control-Allow-*), então o
browser bloqueia chamadas feitas direto do Swagger UI. Este servidor resolve
isso servindo os arquivos desta pasta e fazendo proxy de /gabriel/* para a API.

Uso:
    python3 spec/openapi/serve.py
    # abra http://localhost:8787/pabip-recebendo-leituras-de-placa.html
    # no "Servers" do Swagger, escolha http://localhost:8787/gabriel
"""

import http.server
import os
import ssl
import urllib.error
import urllib.request

UPSTREAM = "https://integrations.gabriel.com.br"
PORT = 8787
PROXY_PREFIX = "/gabriel"
FORWARD_HEADERS = {"x-api-key", "x-api-version", "content-type", "accept"}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.path.dirname(os.path.abspath(__file__)), **kwargs)

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "X-API-Key, X-API-Version, Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def _proxy(self, method):
        upstream_path = self.path[len(PROXY_PREFIX):] or "/"
        url = UPSTREAM + upstream_path
        headers = {k: v for k, v in self.headers.items() if k.lower() in FORWARD_HEADERS}
        body = None
        length = int(self.headers.get("Content-Length") or 0)
        if length:
            body = self.rfile.read(length)
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            resp = urllib.request.urlopen(req, context=ssl.create_default_context())
        except urllib.error.HTTPError as e:
            resp = e
        except urllib.error.URLError as e:
            self.send_response(502)
            self._cors()
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(f"Upstream error: {e.reason}".encode())
            return
        data = resp.read()
        self.send_response(resp.status if hasattr(resp, "status") else resp.code)
        self._cors()
        for k, v in resp.headers.items():
            if k.lower() in {"content-type", "cache-control", "retry-after"}:
                self.send_header(k, v)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path.startswith(PROXY_PREFIX + "/") or self.path == PROXY_PREFIX:
            self._proxy("GET")
        else:
            super().do_GET()

    def do_POST(self):
        if self.path.startswith(PROXY_PREFIX + "/") or self.path == PROXY_PREFIX:
            self._proxy("POST")
        else:
            self.send_error(404)


if __name__ == "__main__":
    print(f"Swagger UI: http://localhost:{PORT}/pabip-recebendo-leituras-de-placa.html")
    print(f"Proxy:      http://localhost:{PORT}{PROXY_PREFIX}/* -> {UPSTREAM}/*")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
