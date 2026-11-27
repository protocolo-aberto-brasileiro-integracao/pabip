---
title: "Catálogo de descoberta (recordings)"
sidebar_label: "Catálogo de descoberta"
pagination_label: "Catálogo de descoberta"
description: "Catálogo de gravações disponíveis por sensor node."
normative: true
hide_title: true
merge_title: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

## 5.3 Catálogo de descoberta (`recordings`) {#sec-5-3}

```json
{
  "firstClipDate": "2026-05-01T00:00:00Z",
  "lastClipDate": "2026-05-08T14:00:00Z",
  "discontinuities": [
    { "start": "2026-05-03T12:30:00Z", "finish": "2026-05-03T13:10:00Z" },
    { "start": "2026-05-06T02:00:00Z", "finish": "2026-05-06T02:05:00Z" }
  ]
}
```

- `firstClipDate` e `lastClipDate` delimitam a janela disponível.
- `discontinuities` enumera os gaps absolutos dentro dessa janela.
- O cliente que pretende reproduzir um trecho DEVE checar a sobreposição com
  `discontinuities` antes de pedir a playlist VOD.

**Indisponibilidade.** Dois cenários têm status `404`, distinguidos pelo `type`
do Problem Details ([§1.4](../base/erros.md#sec-1-4)):

- `https://protocolo-nacional.dev/problems/sensor-node-not-found` — `{id}` não corresponde
  a nenhum sensor node.
- `https://protocolo-nacional.dev/problems/recordings-unavailable` — sensor node existe,
  mas não há clips disponíveis (ex.: câmera offline há mais que a retenção).

Cliente DEVE diferenciar pelos dois `type` para decidir entre "fonte inválida"
e "fonte sem dado neste momento".

**Escopo.** O ente privado DEVE exigir escopo `video:recorded:read`.

**Rate limit.** 120 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.
