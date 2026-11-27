---
title: "Autenticação na publicação: Ente Privado → Ente Público"
sidebar_label: "Publicação (Privado → Público)"
pagination_label: "Publicação (Privado → Público)"
description: "Como o Ente Privado publica eventos no Ente Público com API key."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Autenticação na publicação: Ente Privado → Ente Público

## 3.3 Ente Privado → Ente Público: publicação autenticada por API key {#sec-3-3}

Para publicar batches de detecções em `POST /image-analytics/events`, o ente privado
autentica pelo mesmo modelo ([§3.2](./consumo.md#sec-3-2)): apresenta sua API key no header `X-API-Key`,
sobre TLS:

```http
POST /image-analytics/events HTTP/1.1
Host: ente-publico.tld
Content-Type: application/json
X-API-Version: 1
X-API-Key: ak_live_2b91f0...
```

- A API key é **emitida pelo Ente Público** (que expõe o endpoint de eventos) e
  entregue ao Ente Privado por canal seguro. Entes privados nunca auto-provisionam.
- **Autorização por escopo.** A key tem escopo de escrita vinculado no servidor,
  correspondente ao tipo de detecção publicada (`image-analytics:plate:write` ou
  `image-analytics:face:write` — ver [§3.4](./escopos.md#sec-3-4)). O `batchType` do envelope DEVE ser
  coerente com o escopo concedido à key.
- **IP allowlist.** O ente público DEVERIA restringir a key aos IPs de egress
  acordados do ente privado.
- **Rotação.** A API key DEVERIA ser rotacionada semestralmente, com janela de
  sobreposição (duas keys válidas durante a troca) para não interromper a
  publicação. Coordenar a virada é responsabilidade do Ente Público (que expõe o endpoint).
