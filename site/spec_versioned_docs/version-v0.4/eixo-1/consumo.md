---
title: "Autenticação no consumo: Ente Público → Ente Privado"
sidebar_label: "Consumo (Público → Privado)"
pagination_label: "Consumo (Público → Privado)"
description: "Como o Ente Público consome APIs do Ente Privado com API key."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Autenticação no consumo: Ente Público → Ente Privado

## 3.2 Ente Público → Ente Privado: consumo autenticado por API key {#sec-3-2}

Para consumir vídeo e dados, o ente público apresenta sua API key no header
`X-API-Key`, sobre TLS:

```http
GET /sensor-nodes HTTP/1.1
Host: ente-privado.tld
X-API-Key: ak_live_8f3c2b...
X-API-Version: 1
```

| Header      | Obrigatório | Descrição                                                      |
| ----------- | ----------- | -------------------------------------------------------------- |
| `X-API-Key` | sim         | API key de longa duração. NÃO DEVE trafegar em URL ou em logs. |

- A API key DEVE ser apresentada em **todas** as chamadas, sempre sobre TLS.
- **Não há endpoint de login nem de refresh.** A key é provisionada out-of-band e
  usada diretamente. Isto elimina o ciclo de vida de token e simplifica o fluxo de
  quem implementa.
- A emissão de credenciais é **prerrogativa do Ente Privado** (que expõe os endpoints
  de consumo). O Ente Público nunca auto-provisiona acesso.

**IP allowlist.** O ente privado DEVERIA restringir cada API key a um conjunto de IPs
ou ranges de origem acordados. Requisições de origem não autorizada DEVEM ser
rejeitadas antes mesmo da validação da key.

**Rate limit.** Para mitigar abuso e uso de credencial vazada, o ente privado DEVE
aplicar:

- 5 requisições com credencial inválida/min por `X-API-Key`.
- 20 requisições com credencial inválida/min por IP de origem.
- Após 5 falhas consecutivas na mesma key, lockout exponencial.

Tentativas que excedam o limite recebem `429` com header `Retry-After`
indicando segundos até liberação. O `type` do Problem Details é
`https://protocolo-nacional.dev/problems/rate_limited`.

**Taxonomia de erros canônica.** Todos sob `https://protocolo-nacional.dev/problems/`:

| `type`            | HTTP status | Quando                                         |
| ----------------- | ----------- | ---------------------------------------------- |
| `invalid_request` | 400         | Requisição malformada, header ausente.         |
| `invalid_api_key` | 401         | `X-API-Key` ausente, desconhecida ou inválida. |
| `key_disabled`    | 403         | Key existe mas foi revogada/suspensa.          |
| `rate_limited`    | 429         | Limite de tentativas excedido (ver acima).     |

**Audit log (LGPD).** O ente privado DEVE registrar cada tentativa de autenticação,
sucesso ou falha, contendo no mínimo: identificador da key (um derivado — prefixo
ou hash —, NUNCA o valor da key), IP de origem, timestamp e resultado (status HTTP

- `type` em caso de erro). Retenção mínima 180 dias.
