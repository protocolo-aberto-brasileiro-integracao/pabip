---
title: "Erros: formato Problem Details"
sidebar_label: "Erros"
pagination_label: "Erros"
description: "Formato canônico de erro (RFC 7807 / Problem Details) usado por todos os endpoints."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Erros: formato Problem Details

## 1.4 Erros {#sec-1-4}

Todos os endpoints — sem exceção — respondem erros no
formato [RFC 7807 — Problem Details](https://www.rfc-editor.org/rfc/rfc7807):

```json
{
  "type": "https://protocolo-nacional.dev/problems/insufficient-scope",
  "title": "Insufficient scope",
  "status": 403,
  "detail": "Required scope: video:recorded:read"
}
```
