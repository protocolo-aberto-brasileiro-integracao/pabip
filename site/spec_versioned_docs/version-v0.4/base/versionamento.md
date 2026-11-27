---
title: "Versionamento do protocolo"
sidebar_label: "Versionamento"
pagination_label: "Versionamento"
description: "Versão do contrato no header X-API-Version e regras de compatibilidade."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Versionamento do protocolo

## 1.3 Versionamento {#sec-1-3}

O versionamento do protocolo é transportado no header
**`X-API-Version: 1`**. NÃO é colocado no path. Isto reduz a fricção de leitura
em logs e ferramentas (cURL, proxies) para o integrador público e mantém os paths
estáveis ao longo de versões compatíveis.

Requisições sem o header DEVERIAM ser interpretadas como versão corrente; o doc
recomenda que clientes enviem o header explicitamente.
