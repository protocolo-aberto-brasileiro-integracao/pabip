# Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública

Uma especificação técnica aberta para a cooperação entre setor privado e poder
público em segurança urbana no Brasil

**Versão v0.5 · Em discussão técnica · Licença Apache 2.0**

> Documento prescritivo. Estabelece como qualquer integração entre **Ente Privado**
> e **Ente Público** DEVE operar nos cinco eixos: autenticação, sensor nodes, vídeo,
> analíticos de imagem e contrapartida.

---

# Preâmbulo

## O que é

Há momentos em que uma cidade deixa de apenas reagir à criminalidade e passa a enfrentá-la de forma estruturada. Diversas cidades brasileiras já deram esse passo, com programas que não foram apenas iniciativas de segurança pública — foram decisões de gestão que redefiniram o que é possível fazer com a infraestrutura que a cidade já tinha e demonstraram, na prática, que a cooperação entre o setor privado e o poder público produz resultados que nenhum dos dois conseguiria sozinho. O **Protocolo Aberto Brasileiro de Integração Público-Privado para Segurança Pública (PABIP)** é a oportunidade de o Brasil inteiro viver esse momento — com um padrão comum, aberto e replicável, construído sobre o que essas experiências pioneiras ensinaram.

Essa infraestrutura privada já existe em escala. Todos os dias, câmeras, sensores e sistemas de alarme espalhados por condomínios, estabelecimentos comerciais e instituições das cidades brasileiras registram ocorrências, detectam movimentos e acionam alertas — financiados por empresas, moradores e estabelecimentos que investem em segurança própria e, sem que isso esteja formalizado em qualquer instrumento jurídico, acabam contribuindo para a segurança coletiva de toda a cidade. É uma contribuição massiva, distribuída e, em grande medida, subutilizada pela ausência de um marco que permita ao poder público aproveitá-la de forma estruturada, legal e recíproca.

A Constituição Federal de 1988, no art. 144, define segurança pública como **dever do Estado, direito e responsabilidade de todos**. Essa definição reconhece, há mais de três décadas, que a segurança pública não é monopólio do aparato estatal — é uma responsabilidade que a sociedade compartilha. O que a Constituição não pôde antecipar foi a escala e a capilaridade da infraestrutura privada de sensoriamento que as cidades brasileiras desenvolveriam nas décadas seguintes, nem o potencial de inteligência que essa infraestrutura seria capaz de gerar. Traduzir esse potencial em cooperação real entre o setor privado e o poder público é o desafio que o PABIP vem endereçar.

O PABIP é esse padrão — aberto, auditável e replicável, construído para que a cooperação entre o setor privado e o poder público deixe de ser uma iniciativa pontual e se torne infraestrutura permanente da segurança urbana brasileira.

## O que o Protocolo representa

Um padrão aberto é infraestrutura pública — e infraestrutura pública gera inteligência coletiva. O PABIP foi desenvolvido para pertencer ao Brasil — à sociedade, às cidades e às instituições que o adotam e o fazem crescer. Qualquer cidade, força de segurança ou parceiro privado pode implementá-lo, auditá-lo e contribuir com sua evolução. O que se constrói dessa forma está disponível em igualdade para todos — do maior centro urbano à menor sede municipal — e cria um legado que transcende gestões e perdura como patrimônio coletivo.

O Protocolo:

i. **nivela o acesso à cooperação em segurança pública.** Com um padrão comum, qualquer município brasileiro passa a contar com a estrutura técnica, jurídica e financeira necessária para transformar dados privados em inteligência aplicada à segurança pública — sem precisar desenvolver sua própria solução, sem depender de capacidade interna especializada, sem começar do zero. O que hoje é realidade de poucos centros urbanos passa a ser direito de todos. Padronizar é, nesse sentido, um ato de equidade federativa — e uma aposta no Brasil que ainda não foi integrado.

ii. **transforma contribuição difusa em parceria reconhecida e recíproca.** Com um marco técnico e jurídico comum, o setor privado passa a contribuir com dados de forma estruturada, rastreável e com devolutiva — e o poder público passa a receber inteligência qualificada de uma rede que nenhum orçamento público seria capaz de construir sozinho. O que antes acontecia de forma fragmentada e sem reconhecimento formal passa a acontecer como parceria institucional, com regras claras para os dois lados e resultado mensurável para a sociedade.

iii. **garante que segurança e privacidade andem juntas — por construção.** A proteção de dados não é uma camada adicionada ao Protocolo depois que ele foi desenhado: é um princípio que organiza cada decisão técnica e jurídica desde o início. Minimização de dados, auditabilidade de cada transação, finalidade declarada e limitada — tudo isso está inscrito no funcionamento do Protocolo, não dependente da disciplina de quem o implementa. Ampliar a capacidade de inteligência urbana e proteger os dados dos cidadãos não são objetivos em tensão: são condições simultâneas de um mesmo projeto.

iv. **torna a transparência verificável por qualquer parte.** Regras abertas e auditáveis permitem que poder público, setor privado e sociedade civil acompanhem como os dados trafegam, quem os acessa e com qual finalidade — não como relatório periódico, mas como característica permanente do sistema. Uma cooperação que pode ser auditada por qualquer um é uma cooperação que qualquer um pode confiar. E confiança é o que transforma uma iniciativa em política pública duradoura.

v. **fecha o ciclo com devolutiva estruturada.** O setor privado que contribui com dados passa a receber de volta, de forma agregada e periódica, os resultados operacionais que essa contribuição gerou. O poder público que recebe inteligência passa a prestar contas sobre o impacto que produziu com ela. A sociedade passa a ter evidência concreta de que a cooperação funciona. Não é apenas transparência — é o mecanismo que mantém todos os lados comprometidos com a parceria no longo prazo.

vi. **é desenhado para crescer.** Novos tipos de sensores, novos parceiros, novos municípios, novas forças de segurança — tudo pode ser incorporado sem reescrever as regras. A governança aberta garante que a evolução do Protocolo reflita as necessidades reais de quem o usa, não as decisões de um único ator. O que começa como padrão técnico tem condições de se tornar, com o tempo, a espinha dorsal da cooperação em segurança pública no Brasil.

## Como se governa

### A cooperação que queremos

A iniciativa privada tem, hoje, volumes enormes de dado útil para o combate ao crime: leituras de placa, evidências de imagem, alertas de presença, capacidade de processamento em escala. As forças de segurança têm o que o privado não tem nem deve ter — o monopólio legítimo da ação, o cruzamento com bases de dados restritas, a investigação, a presença na rua, a responsabilidade institucional pelo desfecho.

O que falta entre os dois é uma ponte simples, segura e regrada entre **quem tem informação**, **quem deseja contribuir com informação** e **quem precisa recebê-la para devolver as ruas a todos os cidadãos**. Uma ponte que também leva o caminho de volta: o resultado da ação pública retorna ao ente privado, que precisa saber se sua entrega gerou impacto, e à sociedade, que precisa enxergar a efetividade da colaboração.

O PABIP é essa ponte. Cada lado segue fazendo o que sabe fazer melhor; o protocolo cuida apenas de como se conectam, com regras públicas, auditáveis e iguais para todos.

### Governança aberta

O PABIP é desenvolvido em aberto, em colaboração entre empresas privadas, entes públicos e sociedade civil. A especificação é pública e qualquer organização que leia o documento pode implementá-la do zero, sem pedir permissão.

### Compromissos que o PABIP assume

Há compromissos que prevalecem sobre qualquer regra específica deste documento:

- **Privacidade desde o design** Cada estrutura transporta o mínimo necessário. O ente privado detecta; o ente público identifica.
- **Segurança como infraestrutura** Implementação não conforme com a camada de segurança é inválida.
- **Auditoria como pré-requisito** Toda transação relevante deixa rastro.
- **Contrapartida como parte estrutural da cooperação** Devolver à rede o impacto dos dados recebidos mantém a colaboração viva e justa para os dois lados.
- **Qualidade mínima como condição de exequibilidade** Pisos mensuráveis, com salvaguarda de suspensão pelo ente público em caso de queda persistente.

## Escopo Técnico

Na sua versão inicial, o PABIP cobre cinco eixos de integração. Cada um resolve um problema concreto da cooperação entre o setor privado e o poder público — e todos operam sobre uma base comum de segurança, autenticação e governança que garante rastreabilidade e conformidade em qualquer implementação.

**Autenticação, segurança e governança (Eixo 1).** A base sobre a qual todos os demais eixos operam: TLS obrigatório, autenticação por API key vinculada a escopo, IP allowlist, registro de auditoria de cada acesso e separação entre ambientes de homologação e produção.

**Sensor nodes (Eixo 2).** Um manifesto padronizado dos pontos de sensoriamento privados integrados — cada um identificado de forma estável, com localização precisa, capacidades declaradas e o parceiro que o opera.

**Vídeo: streaming e gravações (Eixo 3).** Qualquer ente público autorizado acessa, em tempo real ou sob demanda, imagens dos sensores privados integrados — com identificação precisa de cada fonte, qualidade mínima garantida e histórico disponível por no mínimo sete dias.

**Analíticos de imagem (Eixo 4).** Leituras de placa veicular, detecções faciais e outros eventos extraídos de imagem chegam ao poder público em formato padronizado — com localização, timestamp, evidência e identificação da fonte —, no momento em que ocorrem e com responsabilidades claramente delimitadas entre quem detecta e quem age.

**Contrapartida (Eixo 5).** O resultado operacional gerado a partir dos dados recebidos retorna ao ente privado de forma agregada e periódica, e à sociedade como evidência de que a cooperação produz impacto — fechando o ciclo da parceria.

O Protocolo foi desenhado para crescer. Novos tipos de sensores, novas modalidades de dado e novos parceiros — públicos e privados — podem ser incorporados sem reescrever as regras existentes.

---

## 1. Convenções

### 1.1 Vocabulário normativo

Os termos abaixo seguem a [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) na
forma em português:

- **DEVE / NÃO DEVE** — exigência absoluta.
- **DEVERIA / NÃO DEVERIA** — recomendação forte; desvios exigem justificativa.
- **PODE** — permissão; o item é opcional.

### 1.2 Glossário

O glossário está agrupado por tema. Termos em `code` são identificadores que aparecem
nos contratos.

**Partes e estrutura**

| Termo        | Definição                                                                                                                                                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ente Privado | Organização privada que opera a captação urbana (câmeras e sensores), produz e disponibiliza os dados (vídeo, eventos) e recebe a contrapartida. Expõe os endpoints de consumo.                                                           |
| Ente Público | Autoridade pública (prefeitura, polícia, guarda) que consome os dados, atua operacionalmente e devolve a contrapartida. Expõe o endpoint de recebimento de eventos.                                                                       |
| Eixo         | Cada domínio normativo do protocolo: autenticação, sensor nodes, vídeo, analíticos de imagem e contra partida.                                                                                                                            |
| Perfil       | Capacidade de conformidade declarada por uma implementação (`video-live`, `image-analytics-plates`, …). Avaliado por perfil, não em bloco (§2).                                                                                           |
| Capability   | Recurso declarado por um sensor node individual (`live`, `recorded`, `lpr`, `facial`). Distinto de Perfil: Perfil é da implementação; capability é do nó.                                                                                 |

**Sensoriamento, eventos e dados**

| Termo         | Definição                                                                                                                                                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sensor node   | Unidade de captura/sensoriamento identificada por UUID estável. Na v1, apenas o tipo `camera`.                                                                                                                                                                       |
| Evento        | Fato discreto detectado por um sensor node (ex.: leitura de placa, detecção de face).                                                                                                                                                                                |
| `batchType`   | Tipo único dos eventos de um batch. Valores na v1: `plate`, `face`.                                                                                                                                                                                                  |
| Detecção      | Ato do Ente Privado de localizar um padrão na imagem (placa, rosto) sem atribuir identidade.                                                                                                                                                                         |
| Identificação | Cruzamento com bases e atribuição de identidade a uma detecção. Prerrogativa exclusiva do Ente Público (§6.6).                                                                                                                                                       |
| Evidência     | Imagem que evidencia uma detecção. Pode ser representada de diversas formas — por exemplo, um recorte fechado em alta resolução (`evidenceUrl`) e um frame de contexto mais aberto da cena (`contextEvidence.url`).                                                   |
| Bounding box  | Retângulo que localiza a detecção dentro do frame de contexto. Representado pelos quatro cantos em pixels absolutos de `contextEvidence` — `detectionBoxX1`/`detectionBoxY1` (superior-esquerdo) e `detectionBoxX2`/`detectionBoxY2` (inferior-direito). Ver §6.5. |

**Vídeo**

| Termo                  | Definição                                                                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| HLS                    | HTTP Live Streaming — protocolo de entrega de vídeo em segmentos (`.m3u8`).                                                             |
| Live / VOD             | Modalidades de reprodução: ao vivo (live) vs. histórico gravado (VOD, _Video on Demand_).                                               |
| Sessão de playback     | Contexto criado por `POST /video/playback/{id}/session`; a `streamUrl` tem TTL curto para início e a sessão dura até 4h após conectada. |
| LPR                    | _License Plate Recognition_ — leitura automatizada de placas; capability `lpr`.                                                         |
| Catálogo de descoberta | Janela de vídeo disponível (`firstClipDate`/`lastClipDate`) e seus gaps.                                                                |
| Discontinuity          | Intervalo sem gravação dentro da janela disponível.                                                                                     |
| Session ID             | Identificador `sessionId` da sessão de playback, devolvido na criação e usado para encerrá-la (§5.2).                                   |
| Vínculo de cliente     | Restrição de uma sessão de playback ao IP do player que a iniciou (§5.2).                                                               |

**Autenticação e segurança**

| Termo                             | Definição                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| API key                           | Credencial opaca de longa duração, apresentada no header `X-API-Key` sobre TLS. Emitida pela parte que expõe o endpoint. |
| Escopo (scope)                    | Permissão no padrão `eixo:recurso:ação` vinculada à API key no servidor (§3.4).                                          |
| IP allowlist                      | Restrição de uma API key a um conjunto de IPs/ranges de origem acordados.                                                |
| Pre-signed URL (URL pré-assinada) | URL com credenciais embutidas, TTL curto (≤ 5 min) e single-use. Usada para `streamUrl` e `evidenceUrl`.                 |
| Problem Details                   | Formato canônico de erro (RFC 7807) usado por todos os endpoints (§1.4).                                                 |
| Rate limit                        | Limite de requisições por janela; excedentes recebem `429` com header `Retry-After`.                                     |
| Request ID                        | Identificador de uma requisição HTTP no header `X-Request-Id`, gerado pelo cliente ou pelo servidor e ecoado na resposta (§3.5). |
| Actor ID                          | Pseudônimo opaco da pessoa ou do serviço por trás de uma requisição do Ente Público, no header `X-Actor-Id` (§3.5).        |
| Case ref                          | Referência opaca da ocorrência ou justificativa que motiva o acesso, no header `X-Case-Ref` (§3.5).                       |

**Contrapartida e qualidade**

| Termo                     | Definição                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Contra partida (feedback) | Retorno agregado e periódico do Ente Público sobre o impacto dos dados recebidos (Eixo 5).    |
| Resultado Gerado          | Resultado operacional reportado na contrapartida: `recuperacao`, `apreensao`, `investigacao`. |
| SLO                       | _Service Level Objective_ — metas de latência/disponibilidade por endpoint (§8.2).            |
| SLA                       | _Service Level Agreement_ — compromissos de qualidade de mídia do vídeo (§5.4).               |

### 1.3 Versionamento

O versionamento do protocolo é transportado no header
**`X-API-Version: 1`**. NÃO é colocado no path. Isto reduz a fricção de leitura
em logs e ferramentas (cURL, proxies) para o integrador público e mantém os paths
estáveis ao longo de versões compatíveis.

Requisições sem o header DEVERIAM ser interpretadas como versão corrente; o doc
recomenda que clientes enviem o header explicitamente.

### 1.4 Erros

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

O campo `instance` DEVERIA carregar o identificador da requisição (`X-Request-Id`, §3.5) no formato `urn:request:<valor>`.

---

## 2. Perfis de Conformidade

O PABIP é declarado por **perfis granulares**. Um ente privado declara cada perfil que
implementa em sua documentação pública; entes públicos consomem apenas o que está
declarado. A conformidade é avaliada **por perfil**, não em bloco.

| Perfil                   | Cobre                                               | Depende de     |
| ------------------------ | --------------------------------------------------- | -------------- |
| `sensor-nodes`           | Manifesto de nós tipo `camera` (listagem + detalhe) | —              |
| `video-live`             | Streaming ao vivo via HLS                           | `sensor-nodes` |
| `video-recorded`         | Histórico via HLS VOD + catálogo de descoberta      | `sensor-nodes` |
| `image-analytics-plates` | Envio de batches de placa + detalhe de evento       | —              |
| `image-analytics-faces`  | Envio de batches de face + detalhe de evento        | —              |
| `feedback`               | Contra partida agregada de resultados gerados       | —              |

As dependências são **normativas**: um ente público que consome `video-live` DEVE
poder consumir também `sensor-nodes`. Um ente privado que declara `video-live`
DEVE declarar `sensor-nodes`.

---

## 3. Eixo 1 — Autenticação

### 3.1 Um modelo único nos dois sentidos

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

### 3.2 Ente Público → Ente Privado: consumo autenticado por API key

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
ou hash —, NUNCA o valor da key), IP de origem, timestamp, resultado (status HTTP e,
em caso de erro, o `type`) e o `X-Request-Id` da requisição (§3.5). Retenção mínima 180 dias.

### 3.3 Ente Privado → Ente Público: publicação autenticada por API key

Para publicar batches de detecções em `POST /image-analytics/events`, o ente privado
autentica pelo mesmo modelo (§3.2): apresenta sua API key no header `X-API-Key`,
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
  `image-analytics:face:write` — ver §3.4). O `batchType` do envelope DEVE ser
  coerente com o escopo concedido à key.
- **IP allowlist.** O ente público DEVERIA restringir a key aos IPs de egress
  acordados do ente privado.
- **Rotação.** A API key DEVERIA ser rotacionada semestralmente, com janela de
  sobreposição (duas keys válidas durante a troca) para não interromper a
  publicação. Coordenar a virada é responsabilidade do Ente Público (que expõe o endpoint).

### 3.4 Escopos

Escopos vinculam-se a cada API key no servidor (mapa `key → escopos`) e seguem o
padrão `eixo:recurso:ação`. Como o modelo é único nos dois sentidos (§3.1), há
escopos de leitura (consumo, fluxo Ente Público → Ente Privado) e de escrita (publicação,
fluxo Ente Privado → Ente Público):

| Escopo                        | Uso                                                   |
| ----------------------------- | ----------------------------------------------------- |
| `video:live:read`             | Consumo de stream ao vivo                             |
| `video:recorded:read`         | Consumo de histórico (catálogo + VOD)                 |
| `image-analytics:plate:read`  | Consumo de detalhe de evento de placa                 |
| `image-analytics:face:read`   | Consumo de detalhe de evento de face                  |
| `image-analytics:plate:write` | Ente Privado publica batches de placa no ente público |
| `image-analytics:face:write`  | Ente Privado publica batches de face no ente público  |
| `sensor-node:camera:read`     | Listagem e detalhe de nós tipo câmera                 |
| `feedback:write`              | Ente Público publica contra partida no ente privado   |

A API key é opaca e não carrega os escopos no próprio valor; o servidor resolve os
escopos concedidos a partir da key apresentada. Toda chamada DEVE ser autorizada
contra o(s) escopo(s) exigido(s) pelo endpoint alvo — incluindo a publicação de
detecções (§6.1), cujo escopo de escrita DEVE ser coerente com o `batchType` do
envelope.

### 3.5 Rastreabilidade: requisição, ator e caso

Três headers permitem reconstruir, numa auditoria, qual requisição foi feita, por quem
e com qual finalidade. Nenhum deles é credencial: a API key (§3.1) continua sendo a
única autenticação. Nenhum deles é obrigatório: a ausência de qualquer um NÃO DEVE
causar a rejeição da requisição.

| Header         | Sentido                     | Descrição                                                             |
| -------------- | --------------------------- | --------------------------------------------------------------------- |
| `X-Request-Id` | Ambos                       | Identificador da requisição HTTP. UUID v7 recomendado.                |
| `X-Actor-Id`   | Ente Público → Ente Privado | Pseudônimo da pessoa ou do serviço por trás da requisição.            |
| `X-Case-Ref`   | Ente Público → Ente Privado | Referência da ocorrência, protocolo ou justificativa do acesso.       |

**Formato.** Os três headers aceitam de 1 a 128 caracteres do conjunto
`[A-Za-z0-9._:-]`. Valor fora do formato DEVE ser tratado como ausente.

**`X-Request-Id`.**

- O cliente DEVERIA enviar `X-Request-Id` em toda requisição.
- Com o header ausente ou fora do formato, o servidor DEVE gerar um identificador antes
  de qualquer processamento, inclusive antes da IP allowlist, do rate limit e da
  validação da API key.
- O servidor DEVE devolver o identificador vigente no header `X-Request-Id` de toda
  resposta, de sucesso ou de erro, e DEVERIA repeti-lo no campo `instance` do Problem
  Details (§1.4).
- O servidor DEVERIA registrar o identificador junto com o derivado da API key, porque
  clientes distintos podem enviar o mesmo valor.
- Cada tentativa de entrega do webhook (§6.1), inclusive retry, é uma requisição nova e
  DEVERIA levar um `X-Request-Id` novo. O que liga as tentativas é o `batchId`.

**`X-Actor-Id` e `X-Case-Ref`.**

- São enviados apenas pelo Ente Público, nas requisições ao Ente Privado. No webhook de
  eventos (§6.1), o receptor os ignora.
- `X-Actor-Id` DEVERIA usar o prefixo `user:` quando há uma pessoa por trás da ação e
  `service:` quando a requisição é disparada por automação sem pessoa, como a
  sincronização periódica do manifesto de sensor nodes. Automação acionada por uma
  pessoa tem a pessoa como ator.
- O valor de cada header é opaco e NÃO DEVE conter nome, CPF, matrícula, e-mail ou
  outro dado pessoal direto, pois é feito para aparecer em logs.
- O Ente Privado registra os valores como recebidos. Ele não os resolve para uma pessoa
  e não aplica autorização com base neles.
- O Ente Público DEVE manter o mapeamento de cada `X-Actor-Id` para a pessoa ou o
  serviço correspondente por prazo igual ou maior que a retenção do audit log do Ente
  Privado (§3.2), para que a auditoria chegue a quem agiu.

**Quando enviar.** Recomendação por endpoint consumido pelo Ente Público:

| Endpoint                                      | `X-Request-Id` | `X-Actor-Id` | `X-Case-Ref` |
| --------------------------------------------- | -------------- | ------------ | ------------ |
| `GET /sensor-nodes`, `GET /sensor-nodes/{id}` | DEVERIA        | PODE         | PODE         |
| `GET /video/playback/{id}/recordings`         | DEVERIA        | DEVERIA      | PODE         |
| `POST /video/playback/{id}/session` (live)    | DEVERIA        | DEVERIA      | PODE         |
| `POST /video/playback/{id}/session` (VOD)     | DEVERIA        | DEVERIA      | DEVERIA      |
| `DELETE /video/playback/session/{sessionId}`  | DEVERIA        | DEVERIA      | PODE         |
| `GET /image-analytics/{eventId}`              | DEVERIA        | DEVERIA      | DEVERIA      |

**Registro.** Quando presentes, `X-Request-Id`, `X-Actor-Id` e `X-Case-Ref` DEVEM ser
gravados nos registros de auditoria exigidos por este protocolo (§3.2, §5.2 e §6.5).

---

## 4. Eixo 2 — Sensor Nodes (Pontos de Sensoriamento)

Sensor nodes são unidades de captura/sensoriamento. Na v1, o único tipo
normatizado é `camera`. Outros tipos (drones, alarmes sonoros, sensores
Verisure, etc.) ficam fora do escopo desta versão.

O termo é deliberadamente **genérico — "sensor node", não "câmera"**. O protocolo é desenhado para expandir a outras fontes de sensoriamento (alarmes, sensores sonoros, presença) sem reescrever o eixo: o que muda entre tipos é o `nodeType` e as `capabilities`, não a estrutura do nó. Tratar o nó como sensor desde já evita um acoplamento à câmera que custaria caro ao adicionar o próximo tipo.

### 4.1 Endpoints

```
GET /sensor-nodes                              → lista paginada (payload enxuto)
GET /sensor-nodes/{id}                         → detalhe (payload rico)
```

A listagem aceita filtros por `nodeType` e demais campos do contrato (cidade,
estado, capabilities, etc.).

#### Paginação

`GET /sensor-nodes` é paginado por página (não por cursor).

Query params:

| Param      | Default | Restrição      | Descrição                                                |
| ---------- | ------- | -------------- | -------------------------------------------------------- |
| `page`     | `1`     | inteiro ≥ 1    | Número da página (1-indexed).                            |
| `pageSize` | `100`   | inteiro 1..500 | Tamanho da página. Entes Privados DEVEM aceitar até 500. |

Envelope da resposta:

```json
{
  "items": [ ... ],
  "page": 1,
  "pageSize": 100,
  "total": 16500,
  "totalPages": 165
}
```

**Rate limit.** O ente privado DEVE aplicar limite de **60 req/min por API key**.
Excedentes recebem `429` com `type` `https://protocolo-nacional.dev/problems/rate_limited`
e header `Retry-After`.

### 4.2 Payload da listagem

Cada item dentro de `items` retornado por `GET /sensor-nodes` DEVE expor:

| Campo          | Tipo     | Descrição                                                  |
| -------------- | -------- | ---------------------------------------------------------- |
| `id`           | UUID     | Identificador estável do nó                                |
| `nodeType`     | string   | Tipo do nó. Na v1, apenas `camera`                         |
| `title`        | string   | Nome de exibição                                           |
| `latitude`     | number   | WGS84                                                      |
| `longitude`    | number   | WGS84                                                      |
| `address`      | object   | Endereço estruturado (ver §4.4)                            |
| `capabilities` | string[] | Subset de `[live, recorded, lpr, facial]` declarado por nó |
| `partnerName`  | string   | Nome do parceiro (Ente Privado) que opera o nó             |

O Ente Público DEVE persistir `partnerName`, pois é a base para atribuir a
contrapartida (§7) à rede de origem.

Os valores possíveis em `capabilities`:

| Valor      | Significado                                                   |
| ---------- | ------------------------------------------------------------- |
| `live`     | O nó serve stream HLS ao vivo (Eixo 3).                       |
| `recorded` | O nó tem histórico HLS VOD + catálogo de descoberta (Eixo 3). |
| `lpr`      | O nó produz eventos `plate` (Eixo 4).                         |
| `facial`   | O nó produz eventos `face` (Eixo 4).                          |

### 4.3 Payload do detalhe

`GET /sensor-nodes/{id}` retorna o mesmo conjunto de campos da listagem.

**404 normativo.** Quando `{id}` não corresponde a nenhum sensor node, o ente privado
DEVE responder `404` com `type`
`https://protocolo-nacional.dev/problems/sensor-node-not-found` (mesmo `type` usado em §5.3,
para uniformidade entre eixos).

**Cache HTTP.** O ente privado DEVE responder com
`Cache-Control: private, max-age=1800` (30 min). Item por ID muda raramente;
cliente pode reutilizar a resposta dentro desta janela.

**Rate limit.** 120 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.

### 4.4 Estrutura de `address`

```json
{
  "streetAddress": "Avenida Presidente Vargas",
  "number": "1000",
  "complement": "esquina com Rua Uruguaiana",
  "neighborhood": "Centro",
  "city": "Rio de Janeiro",
  "ibgeCityCode": "3304557",
  "state": "RJ",
  "postalCode": "20071-004",
  "country": "BR"
}
```

| Campo           | Tipo   | Obrigatório | Descrição                                                                                                                         |
| --------------- | ------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `streetAddress` | string | sim         | Logradouro (avenida, rua, alameda).                                                                                               |
| `number`        | string | não         | Número do imóvel ou referência. String para tolerar `s/n`, `100A`, etc.                                                           |
| `complement`    | string | não         | Complemento ou referência adicional.                                                                                              |
| `neighborhood`  | string | sim         | Bairro.                                                                                                                           |
| `city`          | string | sim         | Município por extenso, conforme grafia oficial do IBGE.                                                                           |
| `ibgeCityCode`  | string | sim         | Código IBGE do município — string de 7 dígitos. Ver [tabela oficial](https://www.ibge.gov.br/explica/codigos-dos-municipios.php). |
| `state`         | string | sim         | Unidade federativa em sigla de 2 letras (ISO 3166-2:BR).                                                                          |
| `postalCode`    | string | não         | CEP em formato `NNNNN-NNN`.                                                                                                       |
| `country`       | string | sim         | País em ISO 3166-1 alpha-2 (default `BR`).                                                                                        |

**Validação.** O endereço é estruturado justamente para evitar dados redundantes ou
mal-formados. O `number` NÃO DEVE ser repetido dentro de `streetAddress` (o
logradouro não carrega o número); o `postalCode`, quando presente, DEVE seguir o
formato `NNNNN-NNN`. Cada campo carrega um e apenas um dado — sem duplicar
informação entre campos.

Todos os identificadores deste protocolo usam **camelCase**.

---

## 5. Eixo 3 — Vídeo (live + histórico)

### 5.1 Modelo

Live e histórico são duas modalidades do mesmo verbo: **reprodução de vídeo**.
O que muda é o cursor temporal — "agora" vs. "passado". O catálogo do que existe
gravado (`recordings`) é **descoberta**, não consumo.

O eixo é nomeado **Vídeo**, mas seus endpoints vivem sob o submódulo
`/video/playback`.

### 5.2 Endpoints

```
POST   /video/playback/{id}/session                 → cria sessão; retorna sessionId e streamUrl HLS
GET    /video/playback/{id}/recordings              → catálogo de descoberta
DELETE /video/playback/session/{sessionId}          → encerra a sessão
```

Aqui `{id}` é o `id` do sensor node (§4) e `{sessionId}` é o identificador devolvido
na criação da sessão. Players HLS frequentemente não suportam
headers de autenticação como `X-API-Key`. O PABIP resolve isto **sem fallback
inseguro**: o cliente nunca bate diretamente em um `.m3u8`. Ele abre uma sessão
(autenticada por `X-API-Key`) e recebe uma `streamUrl` pré-assinada — URL com
credenciais embutidas — que o player consome sem precisar de header.

> **Por que sessão + URL pré-assinada garante segurança.** O PABIP define em duas etapas: (1) o **acesso é sempre
> autenticado** — só quem apresenta uma `X-API-Key` válida e com escopo abre uma
> sessão, e cada abertura fica registrada em audit log; (2) a `streamUrl` resultante
> é **pré-assinada, single-use e de TTL curto (≤ 5 min)** — serve para iniciar uma
> única reprodução e expira logo, então um link vazado não vira acesso permanente.
> Assim a credencial de longa duração nunca trafega para o player, e o que ele
> recebe é um token efêmero e descartável. É o que permite saber **quem assistiu o
> quê e quando** sem confiar na disciplina de quem segura o link.

**Requisição:**

```http
POST /video/playback/{id}/session HTTP/1.1
Host: ente-privado.tld
X-API-Key: <api-key>
Content-Type: application/json
X-API-Version: 1
X-Request-Id: 0192f8a1-0c11-7a2b-9d3e-4f5a6b7c8d9e
X-Actor-Id: user:7f3a91c2
X-Case-Ref: BO-2026-004512

{
  "startDate": "2026-05-08T13:00:00-03:00",
  "endDate":   "2026-05-08T14:00:00-03:00"
}
```

Body opcional. Sem `startDate` e sem `endDate` → sessão **live**. Ambos presentes →
sessão **VOD**.

**Resposta (200 OK):**

```json
{
  "sessionId": "0192f8a1-2b3c-7d4e-8f90-1a2b3c4d5e6f",
  "streamUrl": "https://...ente-privado.tld/stream.m3u8?token=...",
  "expiresIn": 300
}
```

`sessionId` (UUID v7) identifica a sessão do início ao fim: no encerramento, no vínculo
com o cliente e nos registros de auditoria. O ente privado PODE repeti-lo no header de
resposta `X-Session-Id`.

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
  dentro do TTL. O primeiro uso atraca a sessão ao cliente (ver "Vínculo da sessão ao
  cliente (player)", abaixo).
- **Cobertura da assinatura:** a assinatura DEVE valer para a playlist e para todos os
  segmentos da sessão. Nenhum segmento é servido fora de uma sessão válida.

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

**Auditoria da sessão.** O ente privado DEVE registrar a abertura de cada sessão com, no
mínimo: identificador derivado da API key, `sensorNodeId`, `sessionId`, modo (live ou
VOD), timestamp e resultado. O ente privado DEVE registrar também o
IP atracado, cada revogação com o motivo, o encerramento e a expiração da sessão.
Headers de rastreabilidade, quando presentes, são gravados conforme §3.5.

**Rate limit.** 120 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.

#### Encerramento de sessão

```http
DELETE /video/playback/session/{sessionId} HTTP/1.1
Host: ente-privado.tld
X-API-Key: <api-key>
X-API-Version: 1
X-Request-Id: 0192f8a1-0c11-7a2b-9d3e-4f5a6b7c8d9f
X-Actor-Id: user:7f3a91c2
```

O Ente Público DEVERIA encerrar a sessão assim que o operador deixar de assistir. O
encerramento libera recursos no ente privado e impede qualquer uso posterior da sessão.

- Sucesso → **204 No Content**. Efeito imediato: a `streamUrl` ainda não usada deixa de
  valer e todo request de playlist ou de segmento da sessão passa a ser rejeitado.
- `sessionId` desconhecido, já encerrado, revogado, expirado ou aberto por outra API key
  → `session-not-found`. A resposta é a mesma em todos esses casos, para não revelar a
  existência de sessões de outras keys.
- Escopo: `video:live:read` ou `video:recorded:read`. Key sem nenhum dos dois recebe
  `insufficient-scope`.
- Repetir o DELETE não reabre nem altera a sessão.
- Rate limit compartilhado com a abertura de sessão.

**Taxonomia de erros da sessão.** Todos sob `https://protocolo-nacional.dev/problems/`:

| `type`                    | HTTP status | Quando                                                                                         |
| ------------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `session-not-found`       | 404         | Encerramento de sessão desconhecida, já encerrada, revogada, expirada ou de outra API key.     |

### 5.3 Catálogo de descoberta (`recordings`)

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
do Problem Details (§1.4):

- `https://protocolo-nacional.dev/problems/sensor-node-not-found` — `{id}` não corresponde
  a nenhum sensor node.
- `https://protocolo-nacional.dev/problems/recordings-unavailable` — sensor node existe,
  mas não há clips disponíveis (ex.: câmera offline há mais que a retenção).

Cliente DEVE diferenciar pelos dois `type` para decidir entre "fonte inválida"
e "fonte sem dado neste momento".

**Escopo.** O ente privado DEVE exigir escopo `video:recorded:read`.

**Rate limit.** 120 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.

### 5.4 Qualidade mínima e SLA

| Item                        | Mínimo                           |
| --------------------------- | -------------------------------- |
| Resolução                   | 720p                             |
| Frame rate                  | 10 fps                           |
| Codec                       | H.264                            |
| Bitrate                     | ≥ 768 kbps                       |
| Latência (live)             | < 10 s                           |
| Disponibilidade             | ≥ 95 % mensal (live e histórico) |
| Retenção mínima (histórico) | 7 dias                           |

Nó abaixo dos mínimos é **não-conforme**, independentemente de estar
operacional. O hosting das mídias é responsabilidade do ente privado.

**Definição de disponibilidade.** Aqui, disponibilidade é medida do ponto de vista
de quem consome: o **percentual de tentativas de acesso a vídeo bem-sucedidas sobre
os vídeos que deveriam estar disponíveis** — em outras palavras, das vezes em que um
operador tenta assistir (live ou um trecho dentro da janela de retenção, fora de
`discontinuities`), quantas efetivamente reproduzem. **Não** se trata de uptime de
componente em painel de observabilidade, mas da experiência real de reprodução.

---

## 6. Eixo 4 — Analíticos de Imagem

Este eixo trata de analíticos extraídos de imagens — sejam elas imagens estáticas
ou frames de vídeo. Cobre captura por câmeras de vídeo, câmeras estáticas
estilo Flock e, no futuro, outras modalidades de mídia analisada.

### 6.1 Transporte

O PABIP normatiza apenas o sentido **ente privado → ente público** via webhook:

```http
POST /image-analytics/events HTTP/1.1
Host: ente-publico.tld
Content-Type: application/json
X-API-Version: 1
X-API-Key: <api-key>
```

Autenticação segue o modelo de API key (§3.3). A key DEVE ter escopo de escrita
coerente com o `batchType` do envelope (`image-analytics:plate:write` ou
`image-analytics:face:write`, §3.4).

**Resposta de sucesso.** Aceitação é **all-or-nothing**: o ente público valida o
envelope e responde `202 Accepted` com body mínimo, ou rejeita o batch inteiro
com `4xx`.

```json
{
  "batchId": "uuid-batch",
  "acceptedCount": 80
}
```

`acceptedCount` DEVE refletir o número de eventos aceitos no batch — que, pelo
all-or-nothing, é o total de eventos do envelope. Processamento dos eventos
individuais ocorre após o `202`; disponibilidade em
`GET /image-analytics/{eventId}` é assíncrona e este protocolo NÃO prescreve a
latência entre aceitação e disponibilidade.

**Throughput mínimo (normativo).** Por ente privado autenticado, o ente público DEVE
suportar:

- **100 req/s sustentado.**
- **300 req/s em pico (rajadas).**

Excedentes podem ser rejeitados com `429` (ver taxonomia abaixo). Com batches
de até 500 eventos, esse mínimo cobre confortavelmente cardinalidades na ordem
de 100M+ eventos/mês.

**Payload máximo.** O ente público DEVE aceitar payloads de até **1 MB** por
requisição. Excedentes recebem `413` com `type`
`https://protocolo-nacional.dev/problems/payload_too_large`. (Justificativa: um batch
realista de 500 eventos `plate` com todos os campos opcionais preenchidos
ocupa ~250 KB; 1 MB oferece folga para evolução aditiva de schema.)

**Timeout do ente privado.** O ente privado DEVE configurar timeout de **10 segundos**
para a requisição. Após esse tempo sem resposta, a tentativa é considerada
falha e entra no fluxo de retry abaixo.

**Política de retry do ente privado.** Em caso de `5xx`, `429` ou timeout, o ente privado
DEVE aplicar exponential backoff com jitter ±25%:

| Tentativa | Espera base | Janela com jitter |
| --------- | ----------- | ----------------- |
| 1ª retry  | 1s          | 0.75s – 1.25s     |
| 2ª retry  | 2s          | 1.5s – 2.5s       |

Máximo 2 retries (3 envios contando o original). O teto deliberadamente baixo
evita que, sob indisponibilidade do ente público, uma frota de entes privados insista
muitas vezes sobre a mesma requisição e congestione a fila do ente público.
Idempotência é garantida
pela dupla camada `batchId`/`eventId` documentada em §6.2 — reenviar com o
mesmo `batchId` é seguro e DEVE preservar os identificadores originais.

**Taxonomia de erros canônica.** Todos sob `https://protocolo-nacional.dev/problems/`:

| `type`                    | HTTP status | Quando                                                                                  |
| ------------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `invalid_envelope`        | 400         | Envelope malformado, campos ausentes, `batchCount` ≠ `events.length`, mistura de tipos. |
| `invalid_api_key`         | 401         | `X-API-Key` ausente, inválida ou revogada.                                              |
| `insufficient_scope`      | 403         | Token válido mas sem o escopo de escrita coerente com o `batchType`.                    |
| `batch_already_processed` | 409         | `batchId` já recebido e processado (idempotência).                                      |
| `payload_too_large`       | 413         | Payload excede 1 MB.                                                                    |
| `rate_limited`            | 429         | Throughput excede limite do ente privado; header `Retry-After`.                         |

### 6.2 Envelope em batch

```json
{
  "batchId": "uuid-batch",
  "batchTime": "2026-05-08T14:00:00-03:00",
  "batchCount": 80,
  "batchType": "plate",
  "events": [ ... ]
}
```

| Campo        | Tipo     | Obrigatório | Descrição                                                             |
| ------------ | -------- | ----------- | --------------------------------------------------------------------- |
| `batchId`    | UUID v7  | sim         | Identificador único e estável do batch. Reentregas DEVEM preservá-lo. |
| `batchTime`  | ISO 8601 | sim         | Instante de publicação do batch, com timezone explícito.              |
| `batchCount` | integer  | sim         | Número de eventos em `events`. DEVE estar entre 1 e 500.              |
| `batchType`  | string   | sim         | Tipo único dos eventos do batch. Valores na v1: `plate`, `face`.      |
| `events`     | array    | sim         | Lista de eventos individuais. Cardinalidade entre 1 e 500.            |

- **Batches são homogêneos:** todos os eventos de um batch DEVEM ter o mesmo
  tipo, declarado em `batchType`. Misturar tipos no mesmo batch é violação.
- **Idempotência em dupla camada:** o ente público DEVE deduplicar por `eventId` E
  por `batchId`. Reentregas DEVEM preservar ambos os identificadores. Isto
  protege contra reentrega de batch inteiro e contra reentrega evento-a-evento.
- **Evolução aditiva de `data`:** mudanças no schema de `data` para um
  `batchType` existente DEVEM ser aditivas (novos campos opcionais). Remover
  ou renomear campos, ou alterar tipos, é considerado breaking change e exige
  bump de `X-API-Version`. Esta regra elimina a necessidade de versionar
  `batchType` em si.

### 6.3 Schema do evento individual

```json
{
  "eventId": "a1b2c3d4-e5f6-4789-9012-3456789abcde",
  "eventTime": "2026-05-08T14:00:00-03:00",
  "sensorNodeId": "uuid-camera",
  "partnerName": "Gabriel Tecnologia",
  "latitude": -22.9528,
  "longitude": -43.2076,
  "evidenceUrl": "https://...crop.jpg",
  "data": { "...": "específico do batchType" }
}
```

| Campo          | Tipo     | Obrigatório | Descrição                                                                                                                                                    |
| -------------- | -------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `eventId`      | UUID v7  | sim         | Identificador único e estável do evento.                                                                                                                     |
| `eventTime`    | ISO 8601 | sim         | Instante em que o evento foi detectado, com timezone explícito.                                                                                              |
| `sensorNodeId` | UUID     | sim         | Nó que originou o evento (mesma referência do manifesto em §4).                                                                                              |
| `partnerName`  | string   | sim         | Nome do parceiro (Ente Privado) que originou o evento. Permite ao Ente Público atribuir a detecção à rede de origem. |
| `latitude`     | number   | sim         | WGS84 do nó. Sobe à raiz por ser propriedade estável (do sensor, não do evento).                                                                             |
| `longitude`    | number   | sim         | WGS84 do nó.                                                                                                                                                 |
| `evidenceUrl`  | string   | sim         | Crop em alta resolução (placa ou rosto). Evidência primária, pré-assinada.                                                                                   |
| `data`         | object   | sim         | Conteúdo específico do `batchType` do envelope (ver §6.4 para `plate`).                                                                                      |

**Catálogo de `batchType` previsto:**

| `batchType` | Significado                         | Status na v1.0 |
| ----------- | ----------------------------------- | -------------- |
| `plate`     | Leitura de placa (§6.4)             | Normativo      |
| `face`      | Detecção facial (sem identificação) | Normativo      |

### 6.4 Esquema de `data` por `batchType`

O conteúdo de `data` depende do `batchType` do envelope. Na v1 há dois tipos
normativos: `plate` e `face`. Em ambos, o crop viaja na `evidenceUrl` do
envelope (§6.3) e o `data` carrega apenas o essencial à triagem inicial.

#### `batchType: "plate"`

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

O crop da placa viaja na `evidenceUrl` do envelope (§6.3); o frame de contexto
mais aberto está no objeto `contextEvidence` do endpoint de detalhe (§6.5).

#### `batchType: "face"`

A detecção facial reporta apenas que **um rosto foi detectado** no nó, com a
confiança da detecção. O crop do rosto é a evidência essencial e viaja na
`evidenceUrl` do envelope (§6.3):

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
evento) em até **10 minutos** após a detecção. O endpoint de detalhe (§6.5) serve à
triagem imediata; passada a janela, o dado some na origem. Como em todo o protocolo,
o cumprimento é verificável por auditoria.

### 6.5 Endpoint de detalhe de evento

```
GET /image-analytics/{eventId}
```

ID na rota (não query param). O acesso é sempre por ID, derivado de um evento
previamente recebido. O endpoint é **genérico para qualquer evento** — serve tanto a
`plate` quanto a `face`.

**Resposta:**

A estrutura da resposta é **idêntica para qualquer tipo de evento**; o que muda é o
conteúdo de `data`, que é preenchido de **duas formas diferentes** conforme o
`batchType` (`plate` ou `face`). O exemplo abaixo usa `batchType: plate`; ambas as
formas de `data` no detalhe estão descritas em **"`data` no detalhe"**, logo adiante.

```json
{
  "eventId": "a1b2c3d4-...",
  "eventTime": "2026-05-08T14:00:00-03:00",
  "sensorNodeId": "uuid-camera",
  "partnerName": "Gabriel Tecnologia",
  "latitude": -22.9528,
  "longitude": -43.2076,
  "batchType": "plate",
  "evidenceUrl": "https://...crop.jpg",
  "contextEvidence": {
    "url": "https://...context.jpg",
    "detectionBoxX1": 812,
    "detectionBoxY1": 540,
    "detectionBoxX2": 1004,
    "detectionBoxY2": 631
  },
  "address": {
    "streetAddress": "...",
    "ibgeCityCode": "3304557",
    "...": "..."
  },
  "data": {
    "plate": "ABC1D23",
    "confidence": 0.97,
    "vehicleColor": "preto",
    "vehicleType": "carro",
    "vehicleBrand": "fiat",
    "vehicleModel": "uno",
    "vehicleManufactureYear": 2018,
    "vehicleModelYear": 2019
  }
}
```

Campos planos na raiz, somando ao envelope do evento:

| Campo                | Tipo   | Descrição                                                                                                           |
| -------------------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| `batchType`          | string | Tipo do `data`, herdado do batch original (ver §6.3).                                                               |
| `partnerName`        | string | Nome do parceiro (Ente Privado). Já recebido no envelope (§6.3); repetido aqui por completude. |
| `evidenceUrl`        | string | Crop em alta resolução (placa ou rosto). Já recebido no envelope (§6.3); repetido aqui por completude.              |
| `contextEvidence`    | object | Frame mais aberto da cena + a localização da detecção nele (ver abaixo). Opcional, mas íntegro quando presente. **Exclusivo do detalhe.** |
| `address`            | object | Endereço completo, mesma estrutura usada em §4.4. **Exclusivo do detalhe.**                                         |

**Objeto `contextEvidence`.** O frame de contexto e a localização da detecção nele
viajam juntos em um único objeto **opcional**. Ou o objeto está ausente, ou está
presente **íntegro** — não há campo "obrigatório só se outro existir". Quando
presente, ele traz o frame mais aberto da cena (`url`) e os quatro cantos
`detectionBox*` que localizam a detecção (placa **ou** rosto) dentro desse frame —
sem os quais uma cena ampla com múltiplas placas/faces seria ambígua. Os cantos são
**coordenadas em pixels absolutos** (estilo Pascal VOC) dentro de `url`; as dimensões
da imagem são obtidas da própria `url` ao carregá-la, então não trafegam aqui:

```json
"contextEvidence": {
  "url": "https://...context.jpg",
  "detectionBoxX1": 812,
  "detectionBoxY1": 540,
  "detectionBoxX2": 1004,
  "detectionBoxY2": 631
}
```

| Campo            | Tipo    | Obrigatório | Descrição                                                           |
| ---------------- | ------- | ----------- | ------------------------------------------------------------------- |
| `url`            | string  | sim         | Frame mais aberto da cena, pré-assinado (ver pré-assinatura abaixo).|
| `detectionBoxX1` | integer | sim         | Coordenada X do canto superior-esquerdo da detecção, em pixels.     |
| `detectionBoxY1` | integer | sim         | Coordenada Y do canto superior-esquerdo da detecção, em pixels.     |
| `detectionBoxX2` | integer | sim         | Coordenada X do canto inferior-direito da detecção, em pixels.      |
| `detectionBoxY2` | integer | sim         | Coordenada Y do canto inferior-direito da detecção, em pixels.      |

**`data` no detalhe.** O conteúdo de `data` no detalhe segue o `batchType` do evento —
preenchido de uma das **duas formas** abaixo:

**`batchType: plate`** — o `data` do detalhe acrescenta os **metadados de veículo**
(todos opcionais — nem sempre o OCR os infere), que não viajam no primeiro envio (§6.4):

| Campo                    | Obrigatório | Descrição                                           |
| ------------------------ | ----------- | --------------------------------------------------- |
| `vehicleColor`           | não         | Cor predominante do veículo, em texto livre.        |
| `vehicleType`            | não         | Tipo do veículo (ex.: `carro`, `moto`, `caminhão`). |
| `vehicleBrand`           | não         | Marca/fabricante.                                   |
| `vehicleModel`           | não         | Modelo.                                             |
| `vehicleManufactureYear` | não         | Ano de fabricação (inteiro de 4 dígitos).           |
| `vehicleModelYear`       | não         | Ano modelo (inteiro de 4 dígitos).                  |

**`batchType: face`** — o `data` do detalhe permanece `{ confidence }`
(§6.4); faces não acrescentam metadados de `data` no detalhe. O enriquecimento
da face vem nos campos de raiz do detalhe: o objeto **`contextEvidence`** — o frame de
contexto mais aberto (`url`), sobre o qual o Ente Público pode rodar analíticos
adicionais (cor de roupa, porte, etc.), com os cantos `detectionBox*` que localizam o
rosto na cena — e o **`address`** completo. Esses campos só existem no detalhe; é o que dá ao Ente
Público motivo concreto para consultar o endpoint de detalhe também no caso de
faces, e não apenas para placas.

- As URLs de evidência (`evidenceUrl` e `contextEvidence.url`) DEVEM ser pré-assinadas
  (TTL ≤ 5 min, single-use), seguindo o mesmo contrato de pré-assinatura usado para a
  `streamUrl` em §5.2.
- O escopo necessário é `image-analytics:plate:read` (eventos de placa) ou
  `image-analytics:face:read` (eventos de face), conforme o `batchType`.
- **Rastreabilidade.** A requisição DEVERIA trazer `X-Actor-Id` e `X-Case-Ref`
  (§3.5), em especial para eventos `face`.
- **Auditoria obrigatória.** O ente privado DEVE registrar log de acesso de cada
  requisição a este endpoint, contendo no mínimo: identificador da API key (um
  derivado, nunca o valor da key), `eventId` requisitado, timestamp e resultado, além
  de `X-Request-Id`, `X-Actor-Id` e `X-Case-Ref` quando presentes.
  Esse registro fecha o ciclo de feedback entre ente privado e ente público.

**404 normativo, dois `type` distintos.** O ente privado DEVE diferenciar:

- `https://protocolo-nacional.dev/problems/event-not-found` — `{eventId}` nunca existiu
  (ID inválido, grafia incorreta).
- `https://protocolo-nacional.dev/problems/event-expired` — evento existiu mas foi removido
  pela política de retenção do ente privado (§8.1).

Cliente usa o `type` para decidir entre "checar a origem do ID" e "aceitar a
perda do dado".

**Rate limit.** 50 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.

### 6.6 Separação detecção/identificação

O ente privado **detecta** ("placa ABC1D23 lida no nó X com confiança 0.97").
O cruzamento com bases de dados, a identificação e a decisão operacional são
prerrogativa exclusiva do ente público. Entes Privados não têm acesso a bases públicas de
restrição. Esta separação é estrutural, não operacional.

---

## 7. Eixo 5 — Contra Partida (feedback)

### 7.1 Por que existe

Sem retorno do estado, o ente privado opera às cegas: não sabe se os dados transmitidos
geraram impacto operacional, e a sociedade não consegue avaliar a efetividade da
rede público-privada. O PABIP institui a contra partida como componente
estrutural — não como cortesia opcional.

### 7.2 O que NÃO é

A contra partida **não é devolutiva 1:1 por evento**. Em redes que processam
volumes na ordem de **100M+ leituras/mês**, exigir retorno individualizado é
fisicamente irreal e geraria ruído que afasta a adoção.

Não há expectativa de o ente público declarar "descartei", "não agi" ou
"falso positivo" para cada evento.

### 7.3 O que é

Contra partida **agregada e periódica**. O ente público reporta volumes de
**resultados gerados** numa janela de tempo:

| Resultado Gerado | Significado                                                        |
| ---------------- | ------------------------------------------------------------------ |
| `recuperacao`    | Bem (veículo, objeto) recuperado a partir de evento(s) recebido(s) |
| `apreensao`      | Apreensão de pessoa, droga, arma ou outro ilícito                  |
| `investigacao`   | Caso instaurado ou subsidiado por evento(s) recebido(s)            |

Outros resultados (descartado, falso positivo, sem ação) **não exigem** retorno.

### 7.4 Vinculação a eventos

A vinculação de cada resultado gerado a um `eventId` específico é **desejável
quando possível, não exigida**. O foco é prestação de contas estatística, não
rastreabilidade evento-a-evento. Múltiplos eventos podem subsidiar um mesmo
resultado; a maioria dos eventos não terá resultado associado.

### 7.5 Anonimização

O resultado gerado é **estatístico, não investigativo**. NÃO contém:

- Nomes ou identificação de pessoas envolvidas;
- Números de inquérito ou processo;
- Detalhes táticos da operação (unidade, viatura, operador, localização exata).

O ente privado sabe que houve N apreensões na janela; não sabe quem, onde
especificamente, ou por qual operação.

### 7.6 Métricas deriváveis

A partir do agregado, são calculáveis automaticamente:

- Distribuição de resultados gerados por janela e por tipo;
- Taxa aproximada de impacto sobre o tráfego enviado;
- Evolução longitudinal por região e modalidade.

Essas métricas alimentam dashboards públicos (transparência) ou restritos
(gestão), a critério de cada integração.

---

## 8. Camadas Transversais

### 8.1 LGPD by design

Três princípios atravessam todos os eixos.

1. **Minimização** — cada payload transporta apenas o mínimo necessário. A
   imagem viaja como URL pré-assinada, nunca como bytes embarcados: o envelope
   carrega só o crop essencial à detecção (`evidenceUrl`), enquanto o frame de
   contexto e o `address` completo ficam no endpoint de detalhe (§6.3/§6.5);
   metadados de veículo descem para o detalhe; feedback é anonimizado; detecção
   viaja sem identificação.
2. **Separação detecção/identificação** — ente privado detecta; ente público identifica
   e age. Ente Privado nunca cruza com bases públicas de restrição. Esta separação é
   condição de conformidade com a LGPD: o privado não tem acesso ao que é do
   estado.
3. **Retenção máxima declarada** — o ente privado publica retenção máxima por
   categoria (imagens, eventos, feedback) em sua documentação pública. Ente Público
   sabe quando o dado some. Evidências de face têm regra de deleção mais estrita
   (10 min) — ver §6.4. As API keys (§3.3) DEVERIAM ser rotacionadas
   semestralmente, com janela de sobreposição, para limitar a exposição em caso de
   vazamento.

### 8.2 SLO mínimo (regra global)

Todo endpoint normativo do PABIP DEVE atender, no mínimo:

- **Latência:** p95 < 2s, p99 < 5s.
- **Disponibilidade:** ≥ 99.5% mensal.

A medição é por endpoint, observada no servidor que responde a requisição,
excluindo tempo de rede do cliente. A janela de avaliação é o mês calendário.

> **Nota.** §5.4 declara disponibilidade ≥ 99% mensal para o **stream de vídeo**
> (qualidade de mídia: live + histórico servidos). Isso é distinto do SLO dos
> **endpoints HTTP** que abrem a sessão (`POST /video/playback/{id}/session`) e
> servem o catálogo (`GET /video/playback/{id}/recordings`), os quais seguem a
> regra global de
> 99.5%. §5.4 fica inalterada.
