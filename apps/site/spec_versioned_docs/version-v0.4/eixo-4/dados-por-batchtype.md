---
title: "Esquema de data por batchType (plate, face)"
sidebar_label: "Dados por batchType"
pagination_label: "Dados por batchType"
description: "Conteúdo de data para leituras de placa e detecções de face."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Esquema de `data` por `batchType` (`plate`, `face`)

## 6.4 Esquema de `data` por `batchType` {#sec-6-4}

O conteúdo de `data` depende do `batchType` do envelope. Na v1 há dois tipos
normativos: `plate` e `face`. Em ambos, o crop viaja na `evidenceUrl` do
envelope ([§6.3](./envelope-e-evento.md#sec-6-3)) e o `data` carrega apenas o essencial à triagem inicial.

### `batchType: "plate"`

No primeiro envio (envelope do webhook), o `data` de um evento `plate` carrega
apenas o essencial à triagem inicial:

```json
{
  "plate": "ABC1D23",
  "confidence": 0.97
}
```

| Campo        | Obrigatório | Descrição                                      |
| ------------ | ----------- | ---------------------------------------------- |
| `plate`      | sim         | Placa reconhecida (alfanumérica, sem máscara). |
| `confidence` | sim         | Confiança da OCR (0.0 – 1.0).                  |

O crop da placa viaja na `evidenceUrl` do envelope ([§6.3](./envelope-e-evento.md#sec-6-3)); o frame de contexto
mais aberto está no objeto `contextEvidence` do endpoint de detalhe ([§6.5](./detalhe-do-evento.md#sec-6-5)).

### `batchType: "face"`

A detecção facial reporta apenas que **um rosto foi detectado** no nó, com a
confiança da detecção. O crop do rosto é a evidência essencial e viaja na
`evidenceUrl` do envelope ([§6.3](./envelope-e-evento.md#sec-6-3)):

```json
{
  "confidence": 0.95
}
```

| Campo        | Obrigatório | Descrição                                 |
| ------------ | ----------- | ----------------------------------------- |
| `confidence` | sim         | Confiança da detecção facial (0.0 – 1.0). |

**Deleção obrigatória (categoria sensível).** Dados de detecção facial são categoria
sensível e recebem tratamento mais estrito. O Ente Privado **DEVE deletar** a
evidência de face (o crop em `evidenceUrl` e o frame de contexto associados ao
evento) em até **10 minutos** após a detecção. O endpoint de detalhe ([§6.5](./detalhe-do-evento.md#sec-6-5)) serve à
triagem imediata; passada a janela, o dado some na origem. Como em todo o protocolo,
o cumprimento é verificável por auditoria.
