---
title: "Eixo 1 — Autenticação: um modelo único nos dois sentidos"
sidebar_label: "Modelo único"
pagination_label: "Modelo único"
description: "O mesmo modelo de API key nos dois sentidos de integração."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Eixo 1 — Autenticação: um modelo único nos dois sentidos

## 3. Eixo 1 — Autenticação {#sec-3}

## 3.1 Um modelo único nos dois sentidos {#sec-3-1}

O PABIP normatiza **um único modelo** de autenticação —
**API key opaca sobre TLS, com IP allowlist** — aplicado em ambas as direções de
fluxo. Um único conjunto de regras vale tanto para quem consome dados
(Ente Público → Ente Privado) quanto para quem publica detecções (Ente Privado → Ente Público): a
parte que origina a requisição apresenta sua API key no header **`X-API-Key`**,
sobre conexão TLS.

Padronizar um modelo único — em vez de prescrever métodos distintos por direção —
mantém o protocolo neutro entre implementadores e evita uma regra que favoreça o
ente privado de referência.

**Três camadas, normativas nos dois sentidos:**

- **API key opaca** — credencial de longa duração, emitida pela parte que expõe o
  endpoint (o servidor) e entregue à parte que origina a requisição (o cliente) por
  canal seguro. Apresentada em header `X-API-Key` a cada requisição. NÃO DEVE
  trafegar em URL.
- **TLS obrigatório** — toda requisição DEVE trafegar sobre TLS. É o que garante
  confidencialidade da credencial no fio e autenticação do servidor.
- **IP allowlist** — o servidor DEVERIA restringir cada key a um conjunto de IPs
  ou ranges de origem acordados, como camada adicional contra reuso de credencial
  vazada.

**Validade e rotação.** A API key tem validade longa e não expira por uso. DEVERIA
ser rotacionada semestralmente, com **janela de sobreposição** — duas keys válidas
durante a troca — para que a rotação não cause indisponibilidade. Coordenar a
virada é responsabilidade da parte que expõe o endpoint (que emite a key).

**Redação em logs.** O valor do header `X-API-Key` NUNCA DEVE aparecer em log. Um
identificador derivado da key (prefixo ou hash) PODE ser registrado para
rastreabilidade — o que nunca pode ser logado é a key em si. Como a key é um
segredo de longa duração que viaja em toda requisição, vazamento em log é o
principal vetor de risco do modelo — e a mitigação que depende diretamente do
implementador.
