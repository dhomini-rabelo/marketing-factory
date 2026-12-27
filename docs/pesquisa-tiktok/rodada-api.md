# Gravar a rodada do TikTok na API (formato do corpo)

O pedido de análise manda o Claude gravar a rodada no app. Um projeto guarda várias rodadas. Não há senha, e o app precisa estar aberto.

## Rotas

```
POST {API_URL}/projects/{projectId}/channels/tiktok/rounds
GET  {API_URL}/projects/{projectId}/channels/tiktok/rounds
GET  {API_URL}/projects/{projectId}/channels/tiktok/rounds/{roundId}
PUT  {API_URL}/projects/{projectId}/channels/tiktok/rounds/{roundId}
Content-Type: application/json
```

| Rota | Sucesso | O que faz |
|---|---|---|
| `POST .../rounds` | `201` `{ "id" }` | cria uma rodada; o corpo é a rodada inteira |
| `GET .../rounds` | `200` `{ "rounds": [] }` | lista da mais recente para a mais antiga, por `collectedAt` e depois pela criação |
| `GET .../rounds/{roundId}` | `200` rodada | devolve o resumo, o andamento e o corpo gravado em `data` |
| `PUT .../rounds/{roundId}` | `200` `{ "id" }` | troca o corpo inteiro e mantém o `id`; envie também o que não mudou |

```bash
curl -s -X POST {API_URL}/projects/{projectId}/channels/tiktok/rounds \
  -H 'Content-Type: application/json' -d @rodada.json
```

Sem o header `Content-Type: application/json` o corpo não é lido, e a resposta diz que os campos faltam.

Cada item de `rounds` traz `id`, `collectedAt`, `createdAt`, `savedAt`, `status` (`complete` ou `partial`), `done` e `total` (33; 51 com `scriptVersion: 2`). A rodada aberta traz ainda `missingQueries` (números sem item em `queries`), `blocks` (`block`, `done` e `total` por bloco do roteiro) e `data`. Esses campos de andamento são calculados na leitura: **não os envie**.

- `partial` quer dizer que falta ao menos uma consulta de 1 a 33 (1 a 51 com `scriptVersion: 2`) em `queries`. Uma rodada parcial é gravada normalmente.
- Uma consulta com `status: "notSeen"` não conta como faltante nem entra em `done`.
- Blocos por número, sem `scriptVersion`: TikTok One de 1 a 16, Biblioteca Comercial de 17 a 23, Creative Center de 24 a 29, Creator Search Insights de 30 a 33.
- Blocos por número, com `scriptVersion: 2`: Perfis das marcas de 1 a 6, Buscas de marca de 7 a 18, Buscas da categoria de 19 a 24, Vídeos por dentro de 25 a 36, Perfis de criadores de 37 a 44, Anúncios do Brasil e dos EUA de 45 a 46, Temas buscados no Brasil de 47 a 50, Anúncios da tl;dv 51.

## Respostas de erro

| Status | `error.code` | Quando | O que fazer |
|---|---|---|---|
| `400` | `TIKTOK_ROUND_REJECTED` | o corpo quebra o formato ou uma regra; nada foi gravado | corrija cada item de `error.fields` e envie de novo |
| `400` | `INVALID_JSON` | o corpo não é JSON válido | corrija o arquivo |
| `404` | `PROJECT_NOT_FOUND` | o projeto não existe | confira o `projectId` |
| `404` | `TIKTOK_ROUND_NOT_FOUND` | a rodada não existe ou é de outro projeto | liste as rodadas e use um `id` de lá |
| `413` | `PAYLOAD_TOO_LARGE` | corpo acima de 5 MB; nada foi gravado | encurte os textos e reenvie o documento inteiro, sem dividir |

A recusa da rodada tem este formato:

```json
{
  "error": {
    "code": "TIKTOK_ROUND_REJECTED",
    "message": "Invalid fields: creators.real[2].bio",
    "fields": [
      {
        "field": "creators.real[2].bio",
        "code": "FORBIDDEN_FIELD",
        "message": "creators.real[2].bio must not be stored, remove it and tell the user what was removed"
      }
    ]
  }
}
```

A API confere em duas etapas: primeiro o formato e, só quando ele passa, as regras que cruzam itens. Uma segunda lista de erros pode vir depois da primeira correção.

### Códigos de cada campo recusado

| `fields[].code` | Quando |
|---|---|
| `REQUIRED` | campo ausente, texto obrigatório em branco, `null` onde não é aceito ou lista que exige item e veio vazia |
| `TOO_LONG` | texto ou link acima do limite; `readings` acima de 400 palavras |
| `INVALID_OPTION` | valor fora da lista; a mensagem lista as opções |
| `INVALID_FORMAT` | tipo errado, link ou data inválidos, número fora da faixa |
| `FORBIDDEN_FIELD` | campo extra de contato, bio ou demografia, ou nome, foto ou perfil de cliente; retire e avise o usuário |
| `UNKNOWN_FIELD` | qualquer outro campo extra |
| `TOO_MANY` | acima da quantidade permitida |
| `RULE_BROKEN` | regra que cruza itens |

**Campo extra é recusado**, em qualquer nível. É o contrário da análise do LinkedIn, que o descarta.

`FORBIDDEN_FIELD` vale, em qualquer lugar, para os campos extras `bio`, `email`, `phone`, `telefone`, `whatsapp`, `contact`, `contato`, `demographics`, `demografia`, `age`, `idade`, `gender` e `genero`. Dentro de `customers` vale também para `name`, `nome`, `author`, `autor`, `photo`, `foto`, `avatar`, `profile`, `profileUrl` e `perfil`. Maiúscula, acento e hífen não mudam o resultado.

## Regras que cruzam itens

| `code` | Trecho da `message` | Regra |
|---|---|---|
| `RULE_BROKEN` | `repeats query` | um item por número em `queries` |
| `RULE_BROKEN` | `repeats the id` | `id` único em cada lista: `summary.conclusions`, `content.ads`, `content.describedVideos`, `competitors.ads`, `creators.fromTool[].video`, `opportunities.crossReading`, `opportunities.gaps` |
| `RULE_BROKEN` | `cannot share an id` | `id` diferente entre `content.ads`, `content.describedVideos`, `competitors.ads`, `creators.fromTool[].video` e `tiktokPages.posts[].videoId`, as listas que `inspiredByIds` cita |
| `TOO_MANY` | `web pages per round` | até 110 URLs diferentes em `web.pages` |
| `TOO_MANY` | `web pages about` | até 9 URLs diferentes por concorrente em `web.pages` |
| `TOO_MANY` | `web searches per round` | até 84 itens em `web.searches` |
| `RULE_BROKEN` | `is not an opened page of web.pages` | toda evidência `web` tem a URL em `web.pages` com `opened: true`, salvo com o aviso `visto só na busca` ou `reaproveitado` |
| `TOO_MANY` | `ads for the market` | até 12 itens em `content.ads` por mercado; 6 com `scriptVersion: 2` |
| `TOO_MANY` | `ads of` | até 3 itens em `competitors.ads` por `advertiser` |
| `TOO_MANY` | `creators for the market` | em `creators.fromTool`, até **8 criadores do Brasil** e **4 do exterior** |
| `TOO_MANY` | `cross reading rows` | até 8 linhas em `opportunities.crossReading` por mercado |
| `RULE_BROKEN` | `cannot confirm a size` | criador com `confirmed: true` não pode ter evidência com o aviso `visto só na busca` |
| `RULE_BROKEN` | `was not opened in this round` | a `url` de cada estudo está em `web.pages` com `opened: true`, ou o estudo vem com `reused: true` |
| `RULE_BROKEN` | `supporting sources` | cada conclusão tem ao menos 2 fontes diferentes: URL de evidência `web` sem `visto só na busca`, ou número de consulta de anotação com `example: false`. Duas evidências da mesma página ou consulta valem 1 |
| `RULE_BROKEN` | `is an example` | conclusão não aceita evidência `example` nem anotação com `example: true` |
| `RULE_BROKEN` | `supported only by accounts not confirmed` | com `scriptVersion: 2`, ao menos uma fonte da conclusão vem de fora das contas `unconfirmed`. Contam como a conta: o item do perfil, o item de um vídeo por dentro publicado por ela e o link do TikTok (ou de um subdomínio dele) com `@conta` no primeiro trecho, mesmo codificada como `%40conta`, e o link com `/video/número` ou `/photo/número` de um post dela que está em `posts`, sem diferenciar maiúsculas na conta. **Limite:** link curto (`vm.tiktok.com/...`, `vt.tiktok.com/...`, `tiktok.com/t/...`) não traz conta nem número, a API não o segue e por isso não o liga a conta nenhuma; anote o link inteiro. As buscas da marca (itens 7 a 18) contam como fonte de fora |
| `RULE_BROKEN` | `cites the unconfirmed account` | a conclusão que cita conta `unconfirmed` leva `certainty: "baixa"` |
| `RULE_BROKEN` | `which does not exist in this round` | toda referência (`conclusionId`, `crossReadingId`, `from.id`, `inspiredByIds`) aponta para um `id` que existe. Em `tiktokPages`, todo `videoId` de `searches` e `insideVideos` está em `posts`, e todo `item` de `profiles`, `searches` e `insideVideos`, todo `posts[].seenIn` e todo `posts[].viewsItem` estão em `pages`. O `item` de perfil `not-found` não precisa de página: não há perfil para salvar |
| `RULE_BROKEN` | `the vetoed video` | `inspiredByIds` não aponta para vídeo vetado (`group: "vetado"` ou `banned` preenchido), nem para o post de `tiktokPages.posts` que é o mesmo vídeo (mesmo número no `evidence.url` do vetado) |
| `RULE_BROKEN` | `is not suggested in this round` | `tests[].formatTitle` é igual ao `title` de um item de `formats` |
| `RULE_BROKEN` | `repeats the format title` | um `title` por item de `opportunities.formats` |
| `INVALID_FORMAT` | `must be at most` | `queries[].number` e o `queryNumber` de anotação não passam de 33; de 51 com `scriptVersion: 2` |
| `RULE_BROKEN` | `the script of a saved round does not change` | só no `PUT`: `scriptVersion` igual ao da rodada gravada, ou omitido se ela foi gravada sem ele. A recusa traz só este item; para mudar de roteiro, grave uma rodada nova com `POST` |
| `RULE_BROKEN` | `is required with scriptVersion 2` | com `scriptVersion: 2`, `tiktokPages` vai, com as cinco listas, vazias se nada foi coletado |
| `RULE_BROKEN` | `is only for scriptVersion 2` | sem `scriptVersion`, omita `tiktokPages` |
| `INVALID_FORMAT` | `must be the full link of the video` | o número no link de `posts[].url` é o mesmo de `videoId`, comparados como texto |
| `INVALID_FORMAT` | `the account in the link of the post` | `posts[].account` é a conta do link de `posts[].url`, sem diferenciar maiúsculas; link sem a conta (`/@/video/número`) não é conferido |
| `RULE_BROKEN` | `gives a publication date before 2016 or after the latest reading` | a data que o `videoId` carrega (o número sem os 32 bits finais, em segundos) vai de 2016 até a leitura mais recente das páginas de `seenIn`, com um dia de folga por causa do fuso. A recusa sai em `posts[].videoId` |
| `RULE_BROKEN` | `repeats the video` | um registro por `videoId` em `posts`, com todos os itens em `seenIn` e a visualização da leitura mais recente. A recusa sai do segundo registro em diante |
| `RULE_BROKEN` | `is not the account of any post seen in item` | quando há posts com o `item` do perfil em `seenIn`, ao menos um é da `account` do perfil, sem diferenciar maiúsculas; a mensagem cita as contas achadas. Perfil sem post não é conferido. A recusa sai em `profiles[].account` |
| `RULE_BROKEN` | `is lower than the number of posts` | `profiles[].videoTotal` não é menor que o número de posts da conta com o `item` do perfil em `seenIn` |
| `RULE_BROKEN` | `must say whether the post is about` | todo post citado em `videoIds` de uma busca com `brand` preenchida tem em `brandMentions` um registro com a marca dessa busca, sem diferenciar maiúsculas nem espaços nas pontas. Lista omitida, vazia ou só com outra marca é recusada. Vídeo nas buscas de duas marcas pede um registro de cada. Busca da categoria (`brand: null`) não exige nada |
| `RULE_BROKEN` | `which is not a brand of profiles` | com 6 marcas diferentes em `profiles`, a `brand` preenchida de cada busca é uma delas, sem diferenciar maiúsculas nem espaços nas pontas. Perfil `not-found` conta. Com menos de 6 marcas, a API não confere, mas a grafia continua a de `profiles[].owner.brand`. A recusa sai em `searches[].brand` |
| `RULE_BROKEN` | `but no search of that item has it in videoIds` | post com item de busca (7 a 24) em `seenIn` está em `videoIds` de alguma busca daquele item; item salvo sem registro em `searches` também é recusado. A recusa sai em `posts[].seenIn[]` |
| `RULE_BROKEN` | `because a search of that item has the post in videoIds` | post citado em `videoIds` de uma busca tem o `item` dela em `seenIn`. A recusa sai em `posts[].seenIn` |
| `RULE_BROKEN` | `repeats the brand` | um registro por marca em `brandMentions` de cada post, sem diferenciar maiúsculas nem espaços nas pontas. A recusa sai do segundo em diante, em `posts[].brandMentions[].brand` |
| `RULE_BROKEN` | `repeats the profile of the brand` | um perfil por marca em `profiles`, sem diferenciar maiúsculas nem espaços nas pontas. Perfis de creator (`{ "creator": true }`) podem repetir. A recusa sai do segundo em diante, em `profiles[].owner.brand` |
| `RULE_BROKEN` | `keep a single creator profile per item` | um perfil de creator por `item`. A recusa sai do segundo em diante, em `profiles[].item` |
| `RULE_BROKEN` | `keep a single search per item` | uma busca por `item`, de marca ou da categoria. A recusa sai do segundo em diante, em `searches[].item`. `pages` pode repetir o item: vale a leitura mais recente |
| `RULE_BROKEN` | `keep a single video seen inside per item` | um vídeo por dentro por `item`. A recusa sai do segundo em diante, em `insideVideos[].item` |
| `RULE_BROKEN` | `keep a single record of each video seen inside` | cada `videoId` aparece uma vez em `insideVideos`, mesmo em itens diferentes. A recusa sai do segundo em diante, em `insideVideos[].videoId` |
| `RULE_BROKEN` | `is a search of the category` | nas buscas da categoria (itens 19 a 24), `brand` é `null`. A recusa sai em `searches[].brand` |
| `RULE_BROKEN` | `is a search of a brand` | nas buscas de marca (itens 7 a 18), `brand` vai preenchida. A recusa sai em `searches[].brand` |
| `RULE_BROKEN` | `because insideVideos has this post in that item` | o post de um vídeo por dentro tem o `item` dele em `seenIn`. A recusa sai em `posts[].seenIn` |

Para comparar URLs, a API ignora o trecho depois de `#`, a barra no fim e as maiúsculas do domínio. O nome do concorrente é comparado sem maiúsculas nem espaços nas pontas.

## Como ler as tabelas de campos

**Todo campo precisa aparecer**, mesmo vazio: lista sem item vai como `[]`, e campo que aceita `null` vai como `null`. As exceções são `openingTranslation`, `scriptVersion`, `tiktokPages` e os campos de `tiktokPages` marcados com "omita".

| Tipo | O que enviar |
|---|---|
| texto | string que não seja vazia nem só espaços |
| texto livre | string, pode ser vazia (`""`) |
| texto ou `null` | string ou `null` |
| valor ou ausência | texto, ou `{ "missing": "motivo da falta" }` |
| booleano ou ausência | `true`, `false` ou `{ "missing": "motivo da falta" }` |
| opção ou outro | uma das opções da lista, ou `{ "other": "texto" }` |
| data | `AAAA-MM-DD`, data que existe |
| link | URL `http` ou `https`, até 500 caracteres |

**Mercado** é `brazil` ou `abroad`. Onde o campo é "por mercado", envie um objeto com as duas chaves, `brazil` e `abroad`.

## Evidências

Há três tipos, escolhidos por `origin`. Onde a tabela diz **evidência web**, só a primeira serve. Onde diz **evidência**, servem as três.

`kind` é `fact` (o que o usuário anotou ou a página afirma) ou `hypothesis` (leitura sua).

### Evidência web

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `origin` | texto fixo | `web` |
| `kind` | opção | `fact`, `hypothesis` |
| `statement` | texto | a frase ou o número |
| `translation` | texto ou `null` | tradução curta, se a frase está em outro idioma |
| `sourceName` | texto | nome da fonte |
| `url` | link | página da fonte |
| `publishedAt` | texto ou `null` | data de publicação; `null` sem data |
| `readAt` | data | dia da leitura |
| `market` | opção | `brazil`, `abroad`, `unstated` (não informado) |
| `warnings` | lista de opções | `fonte interessada`, `visto só na busca`, `frase não conferida`, `reaproveitado`; `[]` sem aviso |

Os avisos são conferidos letra por letra. Página não aberta leva `visto só na busca`.

### Evidência de anotação

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `origin` | texto fixo | `annotation` |
| `kind` | opção | `fact`, `hypothesis` |
| `tool` | texto | ferramenta, ex.: `TikTok One` |
| `queryNumber` | inteiro de 1 a 33; até 51 com `scriptVersion: 2` | consulta do roteiro |
| `collectedAt` | data | dia em que o usuário viu |
| `url` | link ou `null` | link anotado |
| `example` | booleano | **sempre `false` numa rodada real** |

Criador citado por uma página é evidência `web`, nunca anotação.

### Evidência de exemplo

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `origin` | texto fixo | `example` |
| `statement` | texto | frase inventada para demonstração; não use numa rodada real |

## Peças que se repetem

### Abertura de capítulo (`opening`)

Os oito blocos de `summary` a `opportunities` têm `opening`, que é este objeto ou `null`.

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `question` | texto | a pergunta do capítulo |
| `answers` | por mercado | um texto para `brazil` e um para `abroad` |
| `certainty` | opção | `alta`, `média`, `baixa` |
| `certaintyReason` | texto | o motivo da certeza |
| `unknowns` | lista | itens com `item` e `searchedIn`, os dois texto: o que não se sabe e onde foi procurado |

### Afirmação com prova

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `text` | texto | a afirmação |
| `evidences` | lista de evidência web | as provas |

### Ficha (`sheet`)

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `onScreenText` | texto livre, até 200 | texto na tela, copiado |
| `about` | texto | do que fala |
| `theme` | objeto | `{ "kind": "hypothesis", "text": "..." }`; só hipótese |
| `pain` | objeto | mesmo formato de `theme` |
| `promise` | objeto | mesmo formato de `theme` |
| `mediaFormat` | opção ou outro | `vídeo`, `carrossel`, `imagem`, `não dá para saber` |
| `videoType` | opção, outro ou `null` | `demonstração`, `UGC`, `pessoa falando`, `encenação`, `tutorial`, `não dá para saber`; `null` se não é vídeo |
| `tone` | opção ou outro | `informal`, `neutro`, `formal`, `não dá para saber` |
| `humor` | opção | `sim`, `não`, `não dá para saber` |
| `speaker` | opção ou outro | `criador`, `pessoa da empresa`, `ator`, `só a tela`, `não dá para saber` |
| `productEarly` | opção | `sim`, `não`, `não dá para saber` |

**Chamada** (`callToAction`) é opção ou outro: `testar grátis`, `saber mais`, `baixar`, `cadastrar`, `seguir para mais`, `comentar`, `sem chamada`, `não dá para saber`.

## Corpo da rodada

### Raiz, consultas e leitura da web

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `collectedAt` | data | data da rodada |
| `scriptVersion` | `2` ou omitido | versão do roteiro; omita na rodada feita com o roteiro de 33 consultas; não envie `null`; não muda depois de gravado |
| `queries` | lista | uma por consulta entregue |
| `queries[].number` | inteiro de 1 a 33; até 51 com `scriptVersion: 2` | número do roteiro |
| `queries[].status` | opção | `done`: achei, ou procurei e não achei. `notSeen`: não consegui ver, a ferramenta não mostra, ou o perfil não foi feito porque a busca trouxe menos criadores. Omita só a consulta de bloco não entregue |
| `queries[].reason` | texto ou `null` | obrigatório (texto) com `notSeen` |
| `notCollected` | lista | o que não foi coletado |
| `notCollected[].item` | texto | o que faltou. Formato sem nenhum item anotado: `Formato: carrossel` ou `Formato: imagem` |
| `notCollected[].reason` | texto | por quê |
| `web` | objeto | páginas, buscas e o que ficou de fora |
| `web.pages` | lista | toda página tentada, aberta ou não |
| `web.pages[].url` | link | endereço |
| `web.pages[].competitor` | texto ou `null` | concorrente de que a página trata |
| `web.pages[].opened` | booleano | `true` só se a página abriu |
| `web.searches` | lista, até 84 | buscas feitas |
| `web.searches[].text` | texto | o que foi buscado |
| `web.searches[].competitor` | texto ou `null` | concorrente buscado |
| `web.notSearched` | lista | itens com `item` e `reason`, os dois texto |
| `summary` | objeto | resumo |
| `market` | objeto | capítulo 1 |
| `customers` | objeto | capítulo 2 |
| `competitors` | objeto | capítulo 3 |
| `channel` | objeto | capítulo 4 |
| `content` | objeto | capítulo 5 |
| `creators` | objeto | capítulo 6 |
| `opportunities` | objeto | capítulo 7 |
| `tiktokPages` | objeto ou omitido | o que foi lido nas páginas do TikTok; obrigatório com `scriptVersion: 2`; omita sem ela; não envie `null` |

### `tiktokPages`

Guarda o que foi lido nas páginas do TikTok que o usuário salvou, ou nos links que ele colou. Um `item` é o número do item do roteiro. Quando o objeto vai, as cinco listas vão juntas, mesmo vazias: rodada parcial é gravada, e o motivo do que falta continua em `queries`. Campo que não vai é omitido: `null` é recusado, e só `searches[].brand` o aceita.

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `pages` | lista | as páginas lidas |
| `profiles` | lista | os perfis das marcas e dos criadores |
| `posts` | lista | os posts vistos, um registro por `videoId` |
| `searches` | lista | as buscas de vídeos |
| `insideVideos` | lista, até 12 | os vídeos vistos por dentro |

**Antes de montar o objeto:**

- Não envie a data do post, totais, medianas nem frequências: o app calcula, e o campo extra é recusado. O `videoTotal` do perfil é aceito.
- Ao colar links, informe sempre quais posts estão fixados no perfil. Um post fixado antigo enviado sem a marca (`pinned: false`) faz a frequência sair errada.
- Um link curto não é aceito: abra-o e copie o endereço inteiro, com `/@conta/video/número` ou `/@conta/photo/número`.
- Tire as hashtags da legenda antes de cortá-la em 200 caracteres. A API não corta: legenda maior é recusada.
- Fala transcrita e dados de quem comentou (nome, @, foto) não entram. Em `commentQuestions` vai só o texto da pergunta.

Além de cada registro, a API confere as referências entre eles, o número do link e a repetição de `videoId`: veja [Regras que cruzam itens](#regras-que-cruzam-itens).

#### `pages[]`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `item` | inteiro de 1 a 44 | item do roteiro que a página atende |
| `source` | opção | `file` (página salva), `pasted-links` (links colados) |
| `fileName` | texto | nome do arquivo; obrigatório com `file`; omita com `pasted-links` |
| `readAt` | data e hora com fuso | quando a página foi lida, ex.: `2026-12-24T00:10:00-03:00` |

#### `profiles[]`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `item` | inteiro de 1 a 44 | item do roteiro. Cada item tem um perfil de creator só |
| `owner` | objeto | `{ "brand": "nome da marca" }` ou `{ "creator": true }`. Cada marca tem um perfil só |
| `account` | texto | a conta, sem `@`; pode ser omitido só com `not-found` |
| `confirmation` | opção | `confirmed`, `unconfirmed`, `not-found`; obrigatório na marca; omita no criador |
| `proofUrl` | link | o que confirma a conta; obrigatório com `confirmed`; omita nos outros casos |
| `searchedIn` | lista de textos | onde a conta foi procurada; obrigatório, com ao menos um item, em `not-found`; omita nos outros casos |
| `followers` | valor ou ausência | como visto na página; obrigatório quando há `account` |
| `videoTotal` | inteiro, 0 ou mais | total de vídeos do perfil; opcional, omita se a página não mostra. Sem ele não se pode afirmar que o perfil foi lido inteiro |

#### `posts[]`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `videoId` | texto só com dígitos | número do post, igual ao do link; envie como texto, nunca como número |
| `account` | texto | conta que publicou, sem `@`; a mesma do link, quando ele a traz |
| `kind` | opção | `video`, `photo` |
| `url` | link | link inteiro do post |
| `seenIn` | lista de inteiros de 1 a 44 | itens em cujas páginas o post apareceu, com ao menos um. Nos itens de busca (7 a 24), o post está em `videoIds` da busca daquele item, e toda busca que o cita tem o item aqui |
| `views` | valor ou ausência | como visto |
| `viewsItem` | inteiro de 1 a 44 | item da leitura de onde saiu `views`; obrigatório quando `views` é texto; senão, omita. É sempre um dos itens de `seenIn` |
| `caption` | valor ou ausência, até 200 | legenda |
| `hashtags` | lista de textos | pode ser vazia |
| `pinned` | booleano | post fixado no perfil; informe sempre, também nos links colados |
| `theme` | hipótese ou ausência | tema: `{ "kind": "hypothesis", "text": "..." }` ou `{ "missing": "motivo" }` |
| `format` | hipótese ou ausência | formato |
| `hook` | hipótese ou ausência | gancho |
| `language` | hipótese ou ausência | idioma |
| `brandMentions` | lista | obrigatório nos posts das buscas de marca, com a marca da busca; nos outros, omita |
| `brandMentions[].brand` | texto | a marca, escrita como em `profiles[].owner.brand`, mesmo quando há menos de 6 perfis. Uma vez por post |
| `brandMentions[].about` | opção | o post fala da marca: `yes`, `no`, `unknown` |
| `brandMentions[].reason` | texto | o motivo da leitura |

#### `searches[]`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `item` | inteiro de 7 a 24 | item do roteiro, uma busca por item: 7 a 18 são buscas de marca e 19 a 24, da categoria |
| `term` | texto | o que foi buscado |
| `brand` | texto ou `null` | a marca buscada, escrita como em `profiles[].owner.brand`, mesmo quando há menos de 6 perfis (a API só confere com os 6); obrigatória nos itens 7 a 18; `null` nos itens 19 a 24, da categoria |
| `videoIds` | lista de textos só com dígitos | na ordem da página; pode ser vazia. Cada vídeo daqui tem o `item` desta busca em `seenIn` |

#### `insideVideos[]`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `item` | inteiro de 25 a 36 | item do roteiro, um vídeo por item; o post tem este item em `seenIn` |
| `videoId` | texto só com dígitos | um post de `posts`; cada vídeo entra uma vez só |
| `country` | valor ou ausência | código do lugar informado |
| `paidLabelSeen` | booleano ou ausência | o rótulo de publicidade foi visto |
| `sheet` | ficha | a mesma [ficha](#ficha-sheet) dos outros capítulos |
| `opening` | texto, até 200 caracteres, pode ser vazio | abertura do vídeo, como em `ads[].opening` |
| `callToAction` | [chamada](#ficha-sheet) | o que o vídeo pede a quem assiste, como em `ads[].callToAction` |
| `likes` | valor ou ausência | curtidas, como vistas |
| `saves` | valor ou ausência | salvamentos, como vistos |
| `comments` | valor ou ausência | número de comentários, como visto |
| `commentQuestions` | lista, até 5 | perguntas dos comentários, até 200 caracteres cada; pode ser vazia |

#### Situações recusadas

Cada uma sai no campo indicado, além das recusas de formato. O `message` é o caminho do campo seguido do texto.

| Situação | Campo | `code` | Texto |
|---|---|---|---|
| página `file` sem `fileName` | `fileName` | `REQUIRED` | `is required` |
| página `pasted-links` com `fileName` | `fileName` | `INVALID_FORMAT` | `must be left out in this item` |
| marca sem `confirmation` | `confirmation` | `REQUIRED` | `is required` |
| criador com `confirmation` | `confirmation` | `INVALID_FORMAT` | `must be left out in this item` |
| `confirmed` sem `proofUrl` | `proofUrl` | `REQUIRED` | `is required` |
| `proofUrl` sem `confirmed` | `proofUrl` | `INVALID_FORMAT` | `must be left out in this item` |
| `not-found` sem `searchedIn`, ou com a lista vazia | `searchedIn` | `REQUIRED` | `is required` |
| `searchedIn` sem `not-found` | `searchedIn` | `INVALID_FORMAT` | `must be left out in this item` |
| `owner` fora dos dois formatos, como `{ "creator": false }` | `owner` | `INVALID_FORMAT` | `must be { "brand": "brand name" } or { "creator": true }`; dado pessoal dentro dele sai também como `FORBIDDEN_FIELD` |
| sem `owner` | `owner` | `REQUIRED` | `is required, send { "brand": "brand name" } or { "creator": true }` |
| sem `account` fora de `not-found` | `account` | `REQUIRED` | `is required` |
| com `account` e sem `followers` | `followers` | `REQUIRED` | `is required` |
| `views` em texto e sem `viewsItem` | `viewsItem` | `REQUIRED` | `is required` |
| `seenIn` vazia | `seenIn` | `REQUIRED` | `is required` |
| `viewsItem` fora de `seenIn` | `viewsItem` | `INVALID_FORMAT` | `must be one of the items in seenIn, the page where the views were read` |

Outros textos próprios destes campos, todos com `INVALID_FORMAT`:

| Campo | Texto |
|---|---|
| `readAt` | `must be a date and time with time zone, such as 2026-12-24T00:10:00-03:00` |
| `videoId`, `videoIds[]` | `must be the video number as text, only digits` |
| `account` de perfil ou de post, com `@` | `must be the account without @, such as tldv.io` |
| `url` de post, curto ou sem o número | `must be the full link of the video, such as https://www.tiktok.com/@account/video/7720299344687205655, open the short link and copy the address` |

### `summary`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `conclusions` | lista, até 7 | no total, somando os mercados |
| `conclusions[].id` | texto | único nas conclusões |
| `conclusions[].text` | texto | a conclusão |
| `conclusions[].markets` | lista de mercado | `brazil`, `abroad` |
| `conclusions[].certainty` | opção | `alta`, `média`, `baixa`; `baixa` quando cita conta não confirmada |
| `conclusions[].evidences` | lista de evidência | cada uma leva também `chapterId` |
| `conclusions[].evidences[].chapterId` | opção | `resumo`, `mercado`, `clientes`, `concorrentes`, `canal`, `conteudo`, `criadores`, `oportunidades` |
| `explanation` | texto ou `null` | obrigatório (texto) com menos de 5 conclusões |

### `market`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `usage` | lista | quem usa |
| `usage[].dimension` | opção | `situação`, `setor`, `regime de trabalho`, `porte de quem avalia` |
| `usage[].label` | texto | o grupo |
| `usage[].evidences` | lista de evidência web | |
| `sizes` | lista | estimativas de tamanho |
| `sizes[].scope` | texto | o que a estimativa inclui |
| `sizes[].year` | texto | ano |
| `sizes[].value` | texto | valor |
| `sizes[].projection` | texto | projeção |
| `sizes[].growth` | texto | crescimento |
| `sizes[].evidence` | evidência web | |
| `alternatives` | lista | o que já usam no lugar |
| `alternatives[].name` | texto | produto |
| `alternatives[].feature` | texto | o recurso |
| `alternatives[].plan` | texto | plano |
| `alternatives[].portuguese` | texto | situação em português |
| `alternatives[].limit` | texto | limite |
| `alternatives[].evidences` | lista de evidência web | |
| `rules` | lista | regras do Brasil |
| `rules[].subject` | opção | `gravação de reunião`, `publicidade com criador` |
| `rules[].point` | texto | o ponto da regra |
| `rules[].origin` | opção | `lei`, `guia oficial`, `leitura de outra pessoa` |
| `rules[].evidence` | evidência web | |

### `customers`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `points` | lista | desejos, queixas e trocas |
| `points[].kind` | opção | `desejo`, `queixa`, `motivo de troca` |
| `points[].market` | mercado | |
| `points[].summary` | texto | o ponto em uma frase |
| `points[].brandsSeen` | inteiro a partir de 0 ou `null` | em quantas marcas foi visto |
| `points[].quotes` | lista | evidência web, com os limites abaixo |
| `points[].quotes[].statement` | texto, até 200 | frase literal do cliente |
| `points[].quotes[].translation` | texto ou `null`, até 200 | tradução |
| `points[].quotes[].product` | texto | produto de que o cliente fala; sendo uma marca com ficha, o nome igual ao da ficha |
| `vocabulary` | lista | expressões usadas |
| `vocabulary[].expression` | texto | a expressão |
| `vocabulary[].market` | mercado | |
| `vocabulary[].usedBy` | opção | `cliente`, `imprensa e marcas` |
| `vocabulary[].reveals` | texto | o que revela |
| `vocabulary[].evidence` | evidência web | |
| `blockers` | lista de evidência web | o que impede a adoção |

### `competitors`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `sheets` | lista | ficha de cada concorrente |
| `sheets[].name` | texto | concorrente |
| `sheets[].summary.promise` | texto | promessa |
| `sheets[].summary.portuguese` | texto | atendimento em português |
| `sheets[].summary.price` | texto | preço |
| `sheets[].priceNote` | texto ou `null` | ressalva do preço |
| `sheets[].certainty` | texto | certeza da ficha, com o motivo |
| `sheets[].unknown` | texto | o que não se sabe |
| `sheets[].promise` | lista de evidência web | |
| `sheets[].audience` | lista de evidência web | |
| `sheets[].portuguese` | lista de evidência web | |
| `sheets[].prices` | lista de evidência web | |
| `sheets[].proofs` | lista de evidência web | |
| `sheets[].praises` | lista de evidência web | |
| `sheets[].complaints` | lista de evidência web | |
| `sheets[].acquisition` | lista de evidência web | |
| `onTikTok` | lista | situação de cada marca no TikTok |
| `onTikTok[].brand` | texto | marca |
| `onTikTok[].status` | opção | `caso publicado`, `só vaga`, `não achado` |
| `onTikTok[].address` | valor ou ausência | endereço do perfil da marca |
| `onTikTok[].whatItDoes` | texto ou `null` | o que faz lá |
| `onTikTok[].numbers` | texto ou `null` | números |
| `onTikTok[].declaredBy` | texto ou `null` | obrigatório (texto) quando `numbers` vem preenchido |
| `onTikTok[].searchedIn` | texto | onde foi procurado |
| `onTikTok[].evidences` | lista de evidência web | |
| `ads` | lista, até 3 por `advertiser` | anúncios da Biblioteca |
| `ads[].id` | texto | único na lista |
| `ads[].advertiser` | texto | anunciante |
| `ads[].opening` | texto livre, até 200 | abertura copiada |
| `ads[].callToAction` | chamada | |
| `ads[].sheet` | ficha | |
| `ads[].evidence` | evidência | |
| `promises` | lista | quadro de promessas |
| `promises[].promise` | texto | a promessa |
| `promises[].reach` | opção | `todos`, `vários`, `só um`, `nenhum` |
| `promises[].brands` | lista de texto | quem promete |
| `promises[].evidences` | lista de evidência web | |
| `brazil` | lista | atendimento ao Brasil |
| `brazil[].name` | texto | concorrente |
| `brazil[].site` | afirmação com prova | site em português |
| `brazil[].priceInReais` | afirmação com prova | preço em reais |
| `brazil[].transcription` | afirmação com prova | transcrição em português |
| `brazil[].support` | afirmação com prova | suporte |
| `brazil[].brazilianCustomer` | afirmação com prova | cliente brasileiro |
| `criticisms` | lista | críticas repetidas |
| `criticisms[].criticism` | texto | a crítica |
| `criticisms[].strength` | texto | o peso da crítica |
| `criticisms[].brands` | lista de texto | marcas criticadas |
| `criticisms[].evidences` | lista de evidência web | |

### `channel`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `reach` | lista | alcance, idade e busca |
| `reach[].topic` | opção | `alcance`, `idade`, `busca` |
| `reach[].market` | mercado | |
| `reach[].title` | texto | título do fato |
| `reach[].evidence` | evidência web | |
| `trending` | lista | assuntos em alta |
| `trending[].subject` | texto | assunto |
| `trending[].market` | mercado | |
| `trending[].measured` | texto | o que foi medido |
| `trending[].evidence` | evidência web | |
| `cases` | lista | casos de software |
| `cases[].company` | texto | empresa |
| `cases[].measured` | texto | o que foi medido |
| `cases[].forBusinesses` | texto | se vende para empresas |
| `cases[].toldBy` | texto | quem conta o caso |
| `cases[].evidence` | evidência web | |
| `measures` | lista | o que os estudos medem |
| `measures[].topic` | opção | `frequência`, `duração`, `horário`, `primeiros segundos`, `disputa` |
| `measures[].finding` | texto | o achado |
| `measures[].sample` | texto ou `null` | amostra |
| `measures[].measuredBy` | texto | quem mediu |
| `measures[].doesNotProve` | texto | o que não prova |
| `measures[].evidence` | evidência web | |

### `content`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `describedVideos` | lista | vídeos descritos por terceiros |
| `describedVideos[].id` | texto | único na lista |
| `describedVideos[].account` | texto ou `null` | conta |
| `describedVideos[].brand` | texto ou `null` | marca |
| `describedVideos[].market` | opção | `brazil`, `abroad`, `unstated` |
| `describedVideos[].group` | opção | `trabalho`, `ferramentas de IA`, `estudo`, `vetado` |
| `describedVideos[].opening` | texto ou `null`, até 200 | abertura |
| `describedVideos[].openingKind` | opção ou `null` | `fala`, `texto na tela`, `legenda`, `só a cena` |
| `describedVideos[].openingTranslation` | texto livre, até 200, opcional | omita a chave quando não houver; `null` é recusado |
| `describedVideos[].scene` | texto ou `null` | cena |
| `describedVideos[].format` | texto | formato |
| `describedVideos[].whoAppears` | texto ou `null` | quem aparece |
| `describedVideos[].duration` | texto ou `null` | duração |
| `describedVideos[].numbers` | texto ou `null` | números |
| `describedVideos[].declaredBy` | texto ou `null` | obrigatório (texto) quando `numbers` vem preenchido |
| `describedVideos[].paid` | `sim` ou `null` | publicidade paga |
| `describedVideos[].banned` | objeto ou `null` | veto ou exposição |
| `describedVideos[].banned.by` | texto | quem decidiu |
| `describedVideos[].banned.reason` | texto | motivo |
| `describedVideos[].banned.country` | texto | país |
| `describedVideos[].evidence` | evidência web | |
| `themes` | por mercado | em cada um, uma lista de temas ou `{ "missing": "motivo" }` |
| `themes.{mercado}[].term` | texto | termo buscado |
| `themes.{mercado}[].popularity` | valor ou ausência | popularidade |
| `themes.{mercado}[].lowSupply` | booleano ou ausência | muita busca e poucos vídeos; o "não mostra" da folha vai como `{ "missing": "a ferramenta não mostra" }`, nunca como `false` |
| `themes.{mercado}[].contentTheme` | texto ou `null` | tema das fichas em que aparece |
| `themes.{mercado}[].evidence` | evidência | |
| `ads` | lista, até 12 por mercado; 6 com `scriptVersion: 2` | anúncios anotados |
| `ads[].id` | texto | único na lista |
| `ads[].market` | mercado | |
| `ads[].advertiser` | texto | anunciante |
| `ads[].opening` | texto livre, até 200 | abertura copiada |
| `ads[].callToAction` | chamada | |
| `ads[].likes` | valor ou ausência | curtidas |
| `ads[].clickRank` | valor ou ausência | faixa de CTR, como texto |
| `ads[].sheet` | ficha | |
| `ads[].evidence` | evidência | |
| `hashtags` | por mercado | uma lista em cada |
| `hashtags.{mercado}[].tag` | texto | a hashtag |
| `hashtags.{mercado}[].note` | texto | nota; sem nada a dizer, `sem nota` |
| `hashtags.{mercado}[].evidence` | evidência | |
| `studies` | lista | estudos de formato; só entra estudo cuja página foi aberta e lida |
| `studies[].measured` | texto | o que mediu |
| `studies[].numbers` | texto | os números |
| `studies[].sample` | texto | amostra |
| `studies[].country` | texto | país |
| `studies[].period` | texto | período |
| `studies[].sourceName` | texto | fonte |
| `studies[].url` | link | página do estudo; também conta em `web.pages` |
| `studies[].sellsRelated` | texto | se quem publica vende algo ligado |
| `studies[].readAt` | data | dia da leitura |
| `studies[].reused` | booleano | `true` se veio de rodada anterior; dispensa a página aberta nesta. Mantenha o `readAt` original |
| `studies[].offline` | booleano | `true` se a página de um estudo reaproveitado saiu do ar |
| `studyWarnings` | lista de texto | ressalvas sobre os estudos |
| `readings` | por mercado | um objeto em cada |
| `readings.{mercado}.suggests` | texto | o que a rodada sugere |
| `readings.{mercado}.cannotConclude` | texto | o que não permite concluir; junto com `suggests`, até 400 palavras |

### `creators`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `fromTool` | lista, até 8 do Brasil e 4 do exterior | criadores das anotações |
| `fromTool[].handle` | texto | nome de usuário |
| `fromTool[].market` | mercado | |
| `fromTool[].country` | texto | país |
| `fromTool[].followers` | valor ou ausência | faixa de seguidores |
| `fromTool[].views` | valor ou ausência | faixa de visualizações |
| `fromTool[].type` | texto | tipo de criador |
| `fromTool[].sponsored` | valor ou ausência | se já fez vídeo patrocinado |
| `fromTool[].reason` | texto | por que falar com ele |
| `fromTool[].video.id` | texto | único entre os vídeos de criador |
| `fromTool[].video.opening` | texto livre, até 200 | abertura do vídeo assistido |
| `fromTool[].video.callToAction` | chamada | |
| `fromTool[].video.views` | valor ou ausência | visualizações do vídeo |
| `fromTool[].video.sheet` | ficha | |
| `fromTool[].video.evidence` | evidência | |
| `fromTool[].evidence` | evidência | |
| `real` | lista | criadores reais lidos na web |
| `real[].handle` | texto | nome de usuário |
| `real[].market` | mercado | |
| `real[].niche` | texto ou `null` | o que faz |
| `real[].size` | texto ou `null` | tamanho no TikTok; obrigatório (texto) se `confirmed` |
| `real[].sizeDate` | texto ou `null` | data do tamanho; obrigatório (texto) se `confirmed` |
| `real[].brands` | texto ou `null` | marcas com que já trabalhou |
| `real[].missing` | lista de texto | o que falta saber |
| `real[].confirmed` | booleano | `true` só com tamanho, data e página aberta |
| `real[].evidence` | evidência web ou `null` | obrigatória se `confirmed` |
| `cited` | lista | criadores citados |
| `cited[].handle` | texto | nome de usuário |
| `cited[].market` | mercado | |
| `cited[].page` | texto | onde foi citado |
| `cited[].note` | texto | nota |
| `cited[].evidence` | evidência | |
| `webMentions` | lista | nomes citados na web |
| `webMentions[].name` | texto | nome |
| `webMentions[].market` | mercado | |
| `webMentions[].note` | texto | nota |
| `webMentions[].evidence` | evidência web | |
| `payments` | lista | quanto se paga |
| `payments[].payer` | texto | quem paga |
| `payments[].network` | texto | rede |
| `payments[].value` | texto | valor |
| `payments[].rule` | texto | condição |
| `payments[].market` | mercado | |
| `payments[].evidence` | evidência web | |
| `searchedWords` | lista de texto | palavras buscadas no TikTok One |
| `foundInBrazil` | inteiro a partir de 0 | criadores encontrados no Brasil |

### `opportunities`

| Campo | Tipo | Conteúdo e opções |
|---|---|---|
| `opening` | abertura ou `null` | |
| `crossReading` | lista, até 8 por mercado | leitura cruzada |
| `crossReading[].id` | texto | único na lista |
| `crossReading[].pain` | texto | dor ou desejo |
| `crossReading[].market` | mercado | |
| `crossReading[].customers` | afirmação com prova | o que o cliente diz |
| `crossReading[].promisedBy` | afirmação com prova | quem promete resolver |
| `crossReading[].criticized` | afirmação com prova | quem é criticado |
| `crossReading[].contentTheme` | texto ou `null` | tema das fichas que corresponde, ou `null` se nenhum ou se o mercado não tem anotações (a tela mostra "não coletado" pela falta de itens) |
| `crossReading[].suggests` | texto | o que a ligação sugere |
| `crossReading[].doesNotProve` | texto | o que não prova |
| `gaps` | lista, até 5 | espaços vazios, no total |
| `gaps[].id` | texto | único na lista |
| `gaps[].crossReadingId` | texto | `id` de uma linha de `crossReading` |
| `gaps[].title` | texto | o espaço |
| `gaps[].pain` | texto | dor |
| `gaps[].missing` | opção | `promessa`, `conteúdo` |
| `gaps[].searchedIn` | texto | onde foi procurado |
| `gaps[].wouldConfirm` | texto | o que confirmaria |
| `gaps[].whoCanCheck` | texto | quem pode conferir |
| `formats` | lista, até 3 | formatos para testar |
| `creatorsToContact` | lista, até 3 | criadores para procurar; mesmos campos de `formats`, com o `title` só a conta, como `@conta`, igual à de `posts` |
| `formats[].title` | texto | a sugestão |
| `formats[].reason` | texto | motivo |
| `formats[].proof` | texto | a prova, em uma frase |
| `formats[].conclusionId` | texto | `id` de uma conclusão do resumo |
| `formats[].evidence` | evidência | |
| `tests` | lista, até 3 | testes na conta |
| `tests[].title` | texto | o teste |
| `tests[].formatTitle` | texto | o formato sugerido que o teste põe à prova: o `title` de um item de `formats`, copiado igual |
| `tests[].format` | texto | formato |
| `tests[].theme` | texto | tema |
| `tests[].tone` | opção ou outro | os mesmos de `tone` na ficha |
| `tests[].openingExample` | texto | abertura de exemplo |
| `tests[].inspiredByIds` | lista com ao menos 1 texto | `id` de `content.ads`, `competitors.ads`, `creators.fromTool[].video` ou `content.describedVideos`, ou `videoId` de `tiktokPages.posts` |
| `tests[].publications` | inteiro a partir de 1 | quantas publicações |
| `tests[].metric` | texto | número a comparar |
| `tests[].unknown` | texto | o que ainda não se sabe |
| `tests[].from.type` | opção | `pain` (linha de `crossReading`) ou `gap` (item de `gaps`) |
| `tests[].from.id` | texto | `id` do item apontado por `type` |
| `tests[].accountHistory` | texto ou `null` | o que o histórico da conta mostra |
| `tests[].evidence` | evidência | |

Como `inspiredByIds` junta cinco listas, não repita um `id` entre elas.

O pedido de análise traz limites de conteúdo além dos desta página, como o de hashtags e o de expressões. A API não os confere.

## Exemplo

O corpo de exemplo é o arquivo [`packages/infra/http/scripts/fixtures/tiktok/edge-round.json`](../../packages/infra/http/scripts/fixtures/tiktok/edge-round.json). O teste `packages/infra/http/scripts/seed-demo.integration.test.ts` o grava pela API.

**Os dados dele são fictícios.** Use o arquivo só para ver o formato. Não copie frase, link, nome, número nem consulta para uma rodada real.
