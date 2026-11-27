---
title: "Eixo 5 — Contrapartida (feedback)"
sidebar_label: "Contrapartida"
pagination_label: "Contrapartida"
description: "Retorno agregado e anonimizado do Ente Público para a rede de origem."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Eixo 5 — Contrapartida (feedback)

## 7. Eixo 5 — Contra Partida (feedback) {#sec-7}

## 7.1 Por que existe {#sec-7-1}

Sem retorno do estado, o ente privado opera às cegas: não sabe se os dados transmitidos
geraram impacto operacional, e a sociedade não consegue avaliar a efetividade da
rede público-privada. O PABIP institui a contra partida como componente
estrutural — não como cortesia opcional.

## 7.2 O que NÃO é {#sec-7-2}

A contra partida **não é devolutiva 1:1 por evento**. Em redes que processam
volumes na ordem de **100M+ leituras/mês**, exigir retorno individualizado é
fisicamente irreal e geraria ruído que afasta a adoção.

Não há expectativa de o ente público declarar "descartei", "não agi" ou
"falso positivo" para cada evento.

## 7.3 O que é {#sec-7-3}

Contra partida **agregada e periódica**. O ente público reporta volumes de
**resultados gerados** numa janela de tempo:

| Resultado Gerado | Significado                                                        |
| ---------------- | ------------------------------------------------------------------ |
| `recuperacao`    | Bem (veículo, objeto) recuperado a partir de evento(s) recebido(s) |
| `apreensao`      | Apreensão de pessoa, droga, arma ou outro ilícito                  |
| `investigacao`   | Caso instaurado ou subsidiado por evento(s) recebido(s)            |

Outros resultados (descartado, falso positivo, sem ação) **não exigem** retorno.

## 7.4 Vinculação a eventos {#sec-7-4}

A vinculação de cada resultado gerado a um `eventId` específico é **desejável
quando possível, não exigida**. O foco é prestação de contas estatística, não
rastreabilidade evento-a-evento. Múltiplos eventos podem subsidiar um mesmo
resultado; a maioria dos eventos não terá resultado associado.

## 7.5 Anonimização {#sec-7-5}

O resultado gerado é **estatístico, não investigativo**. NÃO contém:

- Nomes ou identificação de pessoas envolvidas;
- Números de inquérito ou processo;
- Detalhes táticos da operação (unidade, viatura, operador, localização exata).

O ente privado sabe que houve N apreensões na janela; não sabe quem, onde
especificamente, ou por qual operação.

## 7.6 Métricas deriváveis {#sec-7-6}

A partir do agregado, são calculáveis automaticamente:

- Distribuição de resultados gerados por janela e por tipo;
- Taxa aproximada de impacto sobre o tráfego enviado;
- Evolução longitudinal por região e modalidade.

Essas métricas alimentam dashboards públicos (transparência) ou restritos
(gestão), a critério de cada integração.
