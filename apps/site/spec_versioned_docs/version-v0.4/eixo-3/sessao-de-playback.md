---
title: "Eixo 3 — Vídeo: modelo e sessão de playback"
sidebar_label: "Sessão de playback"
pagination_label: "Sessão de playback"
description: "Modelo de vídeo live e histórico e abertura de sessão de playback com URL pré-assinada."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Eixo 3 — Vídeo: modelo e sessão de playback

## 5. Eixo 3 — Vídeo (live + histórico) {#sec-5}

## 5.1 Modelo {#sec-5-1}

Live e histórico são duas modalidades do mesmo verbo: **reprodução de vídeo**.
O que muda é o cursor temporal — "agora" vs. "passado". O catálogo do que existe
gravado (`recordings`) é **descoberta**, não consumo.

O eixo é nomeado **Vídeo**, mas seus endpoints vivem sob o submódulo
`/video/playback`.

## 5.2 Endpoints {#sec-5-2}

```
POST /video/playback/{id}/session                   → cria sessão; retorna streamUrl HLS
GET  /video/playback/{id}/recordings                → catálogo de descoberta
```

Aqui `{id}` é o `id` do sensor node ([§4](../eixo-2/endpoints.md#sec-4)). Players HLS frequentemente não suportam
headers de autenticação como `X-API-Key`. O PABIP resolve isto **sem fallback
inseguro**: o cliente nunca bate diretamente em um `.m3u8`. Ele abre uma sessão
(autenticada por `X-API-Key`) e recebe uma `streamUrl` pré-assinada — URL com
credenciais embutidas — que o player consome sem precisar de header.

:::note

**Por que sessão + URL pré-assinada garante segurança.** O PABIP define em duas etapas: (1) o **acesso é sempre
autenticado** — só quem apresenta uma `X-API-Key` válida e com escopo abre uma
sessão, e cada abertura fica registrada em audit log; (2) a `streamUrl` resultante
é **pré-assinada, single-use e de TTL curto (≤ 5 min)** — serve para iniciar uma
única reprodução e expira logo, então um link vazado não vira acesso permanente.
Assim a credencial de longa duração nunca trafega para o player, e o que ele
recebe é um token efêmero e descartável. É o que permite saber **quem assistiu o
quê e quando** sem confiar na disciplina de quem segura o link.

:::

**Requisição:**

```http
POST /video/playback/{id}/session HTTP/1.1
Host: ente-privado.tld
X-API-Key: <api-key>
Content-Type: application/json
X-API-Version: 1

{
  "startDate": "2026-05-08T13:00:00-03:00",
  "endDate":   "2026-05-08T14:00:00-03:00"
}
```

Body opcional. Ambos os campos ausentes → sessão **live**. Ambos presentes →
sessão **VOD**.

**Resposta (200 OK):**

```json
{
  "streamUrl": "https://...ente-privado.tld/stream.m3u8?token=...",
  "expiresIn": 300
}
```

A playlist HLS servida tem `#EXT-X-ENDLIST` quando a sessão é VOD; sem
`#EXT-X-ENDLIST` quando é live.

**Contrato da `streamUrl` pré-assinada.** Dois tempos distintos:

- **TTL da URL (validade de início):** a `streamUrl` contém credenciais embutidas
  e tem **TTL ≤ 5 min** (campo `expiresIn`). É o tempo máximo entre a emissão da
  URL e o início da reprodução.
- **Duração da sessão (após iniciada):** uma vez que o player se conecta, a sessão
  fica ativa por **até 4 horas** (configurável pelo ente privado); a reprodução não
  depende mais da URL original. Quando a sessão expirar, o cliente DEVE abrir nova
  sessão.

Requisitos adicionais:

- **Single-use:** a `streamUrl` DEVE permitir iniciar uma sessão **uma única vez**.
  Tentativas posteriores de iniciar com a mesma URL DEVEM ser rejeitadas, mesmo
  dentro do TTL.
- **Validação de Origin:** o ente privado DEVERIA validar o header `Origin` da
  requisição como camada adicional de defesa.

Validações do body:

- Sem `startDate` nem `endDate` → **live**.
- Ambos (ISO 8601), no passado, intervalo válido → **VOD**.
- Apenas `startDate` OU apenas `endDate` → **400 Bad Request**.
- `startDate` e/ou `endDate` no futuro → **400 Bad Request**.
- Intervalo sobrepondo uma discontinuity de `recordings` ou fora da janela → **416 Range Not Satisfiable**.

**Escopo dependente do modo.** O ente privado DEVE exigir o escopo correspondente ao
modo resolvido pelo body:

- Body vazio (sessão live) → escopo `video:live:read`.
- Body com `startDate` e `endDate` (sessão VOD) → escopo `video:recorded:read`.

API key sem o escopo aplicável recebe `403` com `type`
`https://protocolo-nacional.dev/problems/insufficient-scope` indicando o escopo exigido.

**Rate limit.** 120 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.
