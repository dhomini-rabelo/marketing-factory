import { InstagramOpenedBy } from '@/api/models/instagram'
import {
  buildInstagramAccounts,
  buildInstagramCollectionOpening,
  buildInstagramCollectionPath,
  buildInstagramCollectionsUrl,
  buildInstagramCompetitorsUrl,
  buildInstagramReadSoFar,
  buildInstagramRemainingLimits,
  buildInstagramThemes,
  INSTAGRAM_CONTENT_RULES,
  INSTAGRAM_CONTEXT,
  INSTAGRAM_CREATOR_CONNECTIONS_RULE,
  INSTAGRAM_CREATOR_FOUND_THROUGH_RULE,
  INSTAGRAM_HASHTAGS,
  INSTAGRAM_OLD_PROMPT_RULES,
  INSTAGRAM_PAGE_LIMITS,
  INSTAGRAM_PERSONAL_DATA_RULES,
  INSTAGRAM_RESERVE_HASHTAGS,
  INSTAGRAM_VALUE_RULES,
  listUnlinkedInstagramAccounts,
  summarizeInstagramReadings,
  type InstagramPromptCollection,
  type InstagramPromptInput,
} from '@/layout/utils/prompts/instagram-prompt-text'
import { buildInstagramGrokCreatorExample } from '@/layout/utils/prompts/instagram-creator-example'
import { buildInstagramSessionExample } from '@/layout/utils/prompts/instagram-session-example'

const EXAMPLE_DATE = '2000-01-01'

const RULES = `ANTES DE COMEÇAR
- Use o navegador com o Instagram já logado. Se não estiver logado, pare e avise. Nunca peça nem digite senha.

REGRAS DE PARADA
- Pare no primeiro pedido de login, verificação, código ou aviso de limite ou de atividade suspeita. Não tente contornar e não recarregue. Copie o texto do aviso, entregue o que já leu e recomende esperar pelo menos 24 horas.
- No máximo 30 páginas por conversa e ${INSTAGRAM_PAGE_LIMITS.grok} em toda a coleta. São 4 sessões; se você parar antes de completar, pode haver uma sessão a mais, só para o que faltou, dentro das mesmas ${INSTAGRAM_PAGE_LIMITS.grok}. Cada página aberta conta, mesmo que não carregue.
- Sessão é um trecho de até 30 páginas, e cada conversa faz uma sessão só. Ao fim dela, entregue o resultado e pare. A sessão seguinte é em uma conversa nova, com o prompt copiado de novo no app.
- Espere pelo menos 5 segundos entre uma página e outra.
- Só leia. Não curta, não comente, não siga, não mande mensagem, não salve e não publique nada.
- Role cada hashtag e cada página de marcações no máximo 1 vez, e cada aba de vídeos no máximo 2, até 30 vídeos. Anote os links antes de cada nova rolagem, porque o Instagram tira da página o que saiu da tela.
- Você não assiste vídeo e não usa a busca por palavra (ela só devolve contas).
- Não abra post de marca e não leia comentários.`

const READING_ORDER = `O QUE LER, NESTA ORDEM
Pule o que já está em O QUE JÁ FOI LIDO.
1. Contas das marcas, 2 páginas cada (14, contando as 7 abertas na aprovação):
   - vídeos: instagram.com/{conta}/reels/ : seguidores e os primeiros 30 vídeos, cada um com link e visualizações;
   - marcações: instagram.com/{conta}/tagged/ : até 20 links de posts de outras pessoas, com o tipo de cada um (vídeo, foto ou carrossel). Comece pela conta brasileira da tl;dv.

2. Temas 1 a 6 (27 páginas), nesta ordem:
   - tema 1: hashtag #ainotetaker; aba de @mpaige13 (criadora já vista falando de anotação de reunião com IA); vídeo de #ainotetaker; aba do autor.
   - tema 2: hashtag #meetingnotes; vídeo; aba do autor; hashtag #atadereuniao; vídeo; aba do autor.
   - tema 3: hashtag #aitools; aba de @nomadatoast (perfil já visto falando de caneta que grava e resume com IA); vídeo de #aitools de outro autor; aba do autor.
   - tema 4: hashtag #humorcorporativo; vídeo; aba do autor; outro vídeo da mesma hashtag, de outro autor; aba do autor.
   - tema 5: hashtag #gestaodotempo; vídeo; aba do autor; outro vídeo da mesma hashtag, de outro autor; aba do autor.
   - tema 6: hashtag #salestips; vídeo; aba do autor.

3. Temas 7 a 24, na ordem do número, 4 páginas por tema (72): hashtag em inglês; hashtag em português; um vídeo; aba do autor. Nos temas de número ímpar, o vídeo é da hashtag em português; nos pares, da hashtag em inglês. Se ela não tiver vídeo, use a outra.

4. Reserva, 7 páginas:
   - 3 para imprevistos, usadas no momento: conta trocada; página que não carregou; aba do autor do segundo vídeo (abaixo). Se sobrarem no fim, abra mais um vídeo do tema com menos links e, se ele servir, a aba do autor.
   - 4 para as hashtags de reserva, só a página da hashtag: ${INSTAGRAM_RESERVE_HASHTAGS.map((tag) => `#${tag}`).join(', ')}. Se as 3 de imprevistos acabarem, a conta trocada ainda usa uma destas.

TRÊS TIPOS DE PÁGINA DOS TEMAS
- HASHTAG: instagram.com/explore/tags/NOME/ (sem o #). É normal ela mudar para a página de busca: conta como uma página só. Anote os links dos primeiros 20 vídeos, na ordem em que aparecem, e pule fotos e carrosséis. Se não der para saber o tipo de um post, não crie o link: registre em notMeasured. Role no máximo 1 vez. Não abra post nesta página.
- VÍDEO: abra pelo link anotado o primeiro da lista que ainda não foi aberto e que pareça recente: o código do link começa com D e a segunda letra é de T a Z, minúscula ou número. Se nenhum for assim, abra o primeiro ainda não aberto. Anote @ do autor, data (se o ano não aparecer, como está), idioma, curtidas, número de comentários e a primeira frase da legenda. O vídeo é do tema quando a legenda ou o primeiro quadro mostram isso e o idioma é português ou inglês. Ele só serve para abrir a aba do autor se for do tema, o autor não for nenhuma das sete contas e a aba dele ainda não tiver sido aberta.
- ABA DE VÍDEOS: instagram.com/{@}/reels/ : seguidores e os primeiros 30 vídeos, na ordem da página, cada um com link e visualizações. Role no máximo 2 vezes e pare em 30. Não diga o assunto de cada vídeo: ele não aparece nesta aba. São no máximo 29 abas de criadores.

SE ALGO NÃO SERVIR
- Vídeo que não serve: não abra a aba desse autor. Use a página que seria da aba para abrir outro vídeo da mesma hashtag. Se o segundo servir, abra a aba do autor com uma página de imprevisto, se houver; sem ela, só anote. Não faça terceira tentativa.
- Hashtag sem nenhum vídeo: anote como não medido, com o motivo. Se o tema ficar sem hashtag com vídeo, pule as páginas que dependiam dela.
- Perfil fechado ou que não existe: anote, pule e siga.
- Página pulada não é reaproveitada para outra coisa.

CONTA DAS PÁGINAS (${INSTAGRAM_PAGE_LIMITS.grok} em 4 sessões de 30)
14 das contas das marcas (7 abas de vídeos e 7 marcações) + ${INSTAGRAM_HASHTAGS.length} de hashtags + 27 vídeos abertos + 29 abas de criadores + 7 de reserva = ${INSTAGRAM_PAGE_LIMITS.grok}.
Siga a ordem e corte a sessão em 30 páginas, onde quer que esteja. Diga a contagem ao fim de cada item: quantas das 30 da sessão e quantas das ${INSTAGRAM_PAGE_LIMITS.grok} da coleta.
Se uma sessão parar antes das 30 páginas, pode haver uma quinta, só para o que faltou; o total continua ${INSTAGRAM_PAGE_LIMITS.grok}.`

function nextPosition(collection: InstagramPromptCollection | null) {
  const stepOne = collection?.progress.steps.find(({ step }) => step === 1)

  return {
    session: (stepOne?.sessions ?? 0) + 1,
    page: (collection?.progress.pages.grok.used ?? 0) + 1,
    creatorTabs: collection ? summarizeInstagramReadings(collection).creatorVideoTabs.length : 0,
  }
}

function describePosition(collection: InstagramPromptCollection | null) {
  const { session, page, creatorTabs } = nextPosition(collection)

  return `ONDE VOCÊ COMEÇA
A próxima sessão é a ${session} e a próxima página da coleta é a de número ${page}. Abas de criadores já lidas: ${creatorTabs} de 29. Se o app mostrar mais sessões ou páginas usadas, vale o app: a sessão é a seguinte à última gravada e a página é a seguinte à última usada. Sem páginas sobrando, não abra o Instagram: só grave o que ainda não foi gravado.`
}

function describeApproval(collection: InstagramPromptCollection | null) {
  const readings = collection ? summarizeInstagramReadings(collection) : null
  const decided = collection?.links.hashtags.map(({ tag }) => tag.replace(/^#/, '').toLowerCase())
  const pendingAccounts = listUnlinkedInstagramAccounts(collection)
  const pendingHashtags = [...INSTAGRAM_HASHTAGS, ...INSTAGRAM_RESERVE_HASHTAGS].filter(
    (tag) => !decided?.includes(tag),
  )
  const approved = readings
    ? [...readings.approvedHashtags, ...readings.notOpenedHashtags].map(({ tag }) => `#${tag}`)
    : []

  if (!pendingAccounts.length && !pendingHashtags.length) {
    return `APROVAÇÃO
As contas e as hashtags já foram aprovadas na coleta. Não pergunte de novo. Hashtags já aprovadas: ${approved.join(', ')}.`
  }

  return `COMECE ASSIM: UMA APROVAÇÃO SÓ
O que a coleta já tem aprovado não se pergunta de novo. Hashtags já aprovadas: ${approved.length ? approved.join(', ') : 'nenhuma'}.
Contas a confirmar: ${pendingAccounts.length ? pendingAccounts.map((handle) => `@${handle}`).join(', ') : 'nenhuma'}. Marca que a coleta já confirmou com outro @ não se pergunta.
Hashtags a aprovar: ${pendingHashtags.length ? pendingHashtags.map((tag) => `#${tag}`).join(', ') : 'nenhuma'}.
1. Abra a aba de vídeos de cada conta a confirmar: instagram.com/{conta}/reels/ (1 página por conta). Na mesma abertura, anote o nome, os seguidores, o link da bio e os vídeos, para não abrir a página de novo.
2. Mostre, numa mensagem só, uma tabela com marca, @, nome, seguidores, link da bio e o indício de que a conta é da marca (por exemplo, a bio aponta para o site oficial). Mostre também as hashtags a aprovar de cada tema, com as de reserva. Marca sem perfil: mostre-a na tabela sem conta e peça o @ à pessoa.
3. Pergunte: "Essas contas e hashtags estão certas? Responda ok ou diga o que trocar." PARE até a pessoa responder.
4. Conta trocada: abra a certa, com uma página da reserva, e descarte o que leu da errada. Conta sem perfil certo: "perfil não encontrado", e as outras seguem. Hashtag recusada e não trocada: siga sem ela.`
}

function describeRecording({ apiUrl, projectId, collection }: InstagramPromptInput) {
  const url = buildInstagramCollectionsUrl({ apiUrl, projectId })
  const { session, page } = nextPosition(collection)
  const address = collection
    ? `PUT ${url}/${collection.progress.id}/steps/1/sessions/${session} (nas sessões seguintes, o número seguinte no fim)`
    : `PUT ${url}, seguido de barra, o id da coleta, /steps/1/sessions/ e o número da sessão (a primeira é a ${session})`
  const example = buildInstagramSessionExample({
    collectionStartedAt: EXAMPLE_DATE,
    session,
    firstPage: page,
  })

  return `GRAVAÇÃO NO APP
Se você alcança o app (mesma máquina), grave direto nele, ao fim de cada sessão e antes de parar por aviso: ${address}, com o corpo em JSON.
- Ids das marcas: GET ${buildInstagramCompetitorsUrl({ apiUrl, projectId })}. Use o id devolvido em competitorId, só para as contas confirmadas, sempre junto de confirmationEvidence (o indício).
- Sessão nova responde 201; a mesma sessão repetida responde 200 e funde o que chegou. Resposta 409 por valor divergente: o que já está gravado vale; tire esse valor do envio e reenvie o resto. Resposta 400 INSTAGRAM_BLOCK_TRUNCATED: recordCount tem de ser o número de itens de records, e end tem de ser true.
- Corpo: não invente campo. collectionStartedAt é o startedAt da coleta; step é 1; session é o número do endereço; readAt é a data e a hora da leitura, com o fuso.
- pages: uma entrada por página aberta nesta sessão: number (número da página na coleta), url e place ("instagram").
- records, tipo hashtag: tag sem #, topic (o código do tema), language ("pt" ou "en"), status e reason. Aprovada e já aberta: "approved". Aprovada e ainda não aberta: "not-opened". Recusada: "rejected", com o motivo.
- records, tipo profile: handle sem @. followers é número inteiro e só vai junto de followersReadAt (ano-mês-dia) e followersSource (o endereço da página em que você leu).
- records, tipo link: origin é "hashtag", "video-tab" ou "tagged"; source é a hashtag sem #, o @ da aba sem @, ou o @ da marca marcada sem @; position é a ordem na página; format é "video", "photo" ou "carousel"; link é o endereço do post copiado da página, com /p/ ou /reel/.
- videoTabViews é número inteiro: na gravação, converta o que aparece na tela (129K vira 129000; 8.210 vira 8210; 1,2 mi vira 1200000). Sem leitura, null e o motivo em videoTabViewsReason.
- openedVideo só no link de um vídeo que você abriu (reenvie o link com ele): author, publishedAtText, language ("pt", "en" ou "other"), likesText e commentsText como na tela, matchesTopic (é do tema), reason (por que não é) e caption (primeira frase da legenda). Nos outros links, null.
- notMeasured: o que não foi lido, com item e reason. notice: o texto do aviso do Instagram, ou null. missing: o que ainda falta ler, com part e reason. Lista vazia quando não faltar leitura.

EXEMPLO DE CORPO (só o formato: os valores são inventados, não os envie nem os copie)
${JSON.stringify(example, null, 2)}`
}

function describeCreatorRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const example = buildInstagramGrokCreatorExample({ readDate: EXAMPLE_DATE })

  return `GRAVE O CRIADOR CUJO VÍDEO ABRIU
Criador, nesta etapa, é o autor de um vídeo que você abriu com login, que é do tema e não é de nenhuma das sete contas. Aba aberta sem vídeo aberto não vira criador. Não abra página a mais para isso.
IDIOMA FALADO: language é o idioma falado no vídeo ("pt", "en" ou "other"). Nunca o da bio, do nome, da legenda, da hashtag ou o da busca. Ele não se corrige depois: a API recusa outro valor (409). Você só sabe o idioma falado quando a própria página mostra a fala: a fala escrita na tela do vídeo, acompanhando quem fala, ou o som, se você conseguir ouvir. Sem isso, não grave nem entregue esse criador: o Claude grava depois de assistir.
Se você alcança o app, depois de gravar a sessão: PUT ${path}/creators/{@ do criador, sem o @ e em minúsculas}, um por criador. 201 é criador novo; 200 completou um já gravado.
- Antes: GET ${path}/creators. No criador já gravado, repita o language gravado e mande só o que falta.
- Obrigatórios: readAt (data e hora com fuso), language e foundThrough, com ao menos um caminho.
${INSTAGRAM_CREATOR_FOUND_THROUGH_RULE}
${INSTAGRAM_CREATOR_CONNECTIONS_RULE} Vale só o que aparece no vídeo aberto e na aba do autor; em url vai o link em que você viu.
- hasPartnershipNotice: true quando o vídeo aberto mostra o aviso de parceria paga; false quando abriu sem o aviso; null, com motivo, quando não deu para ver.
- profileUnavailable: false quando a aba do autor abriu; true quando o perfil está fechado ou foi removido; null, com motivo, quando você não abriu a aba.
- accountType, area, areaDetail, audience e followers ficam para o Claude: mande null, com o motivo em notMeasured. Os seguidores que você leu vão no registro profile da sessão.
- Todo campo vazio leva motivo em notMeasured, sem @, contando o que já está gravado. Campo preenchido no envio não leva motivo.
- Resposta 409: o gravado vale; tire os campos apontados e reenvie o resto. Resposta 400: corrija o campo apontado, sem inventar valor para passar.
Exemplo do corpo (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

export function buildInstagramGrokBlockFormat(collection: InstagramPromptCollection | null) {
  const startedAt = collection?.progress.startedAt ?? 'a data de início, em ano-mês-dia'

  return `ENTREGA EM BLOCO
Se você não alcançar o app ou a gravação falhar, entregue na própria conversa, ao fim de cada sessão, o bloco abaixo, só com o que foi lido naquela sessão. Não invente comando nem endereço.
FORMATO DO BLOCO, nesta ordem, um registro por linha, com o tipo e campos nomeados separados por |
BLOCO DA ETAPA 1
coleta: ${startedAt} | etapa: 1 | sessão: número
páginas nesta sessão: quantas de 30 | páginas do Grok na coleta: quantas de ${INSTAGRAM_PAGE_LIMITS.grok} | abas de criadores já lidas: quantas de 29
PAGINA | pg=número | link=... (uma linha por página aberta, mesmo que não carregue ou o perfil esteja fechado)
CONTA | marca=... | perfil=@... | link=... | nome=... | seguidores=como no perfil | data=ano-mês-dia | link da bio=... | indício=... | confirmada=sim ou não encontrada
MARCACAO | pg=número | conta=@marca | n=posição | tipo=video, foto ou carrossel | link=... | autor=@...
HASHTAG | tema=número | pg=número | hashtag=... | idioma_da_busca=pt ou en | aprovada=sim ou não | links=quantos
LINK | tema=número | pg=número | n=posição | tipo=video | link=...
VIDEO | tema=número | pg=número | hashtag=... | link=... | autor=@... | data=... | idioma=... | curtidas=... | comentarios=... | serve=sim ou não | motivo=... | legenda=primeira frase
ABA | tema=número ou marca | pg=número | autor=@... | seguidores=... | data=ano-mês-dia | idioma=... | videos=quantos
ITEM | pg=número | n=posição | link=... | views_aba_com_login=como na tela
CRIADOR | autor=@... | data_hora=como em 2000-01-01T10:10:00-03:00 | idioma_falado=pt, en ou other | achado_por=hashtag ou tagged | fonte=hashtag sem # ou @ da marca | link=... | aba=aberta, fechada ou removida, ou não aberta | parceria_paga=sim, não ou não visto | ligacoes=tipo, marca e link de cada, nenhuma ou não visto
NÃO MEDIDO | item=... | motivo=...
AVISO DO INSTAGRAM | texto do aviso, ou "nenhum"
FALTA | o que ainda não foi lido, ou "nada"
TOTAL DE REGISTROS: quantos
FIM DO BLOCO DA ETAPA 1
O total conta as linhas de registro, inclusive as de PAGINA, de CRIADOR e de NÃO MEDIDO. Não conta o cabeçalho, AVISO, FALTA, TOTAL nem FIM. No bloco, os números vão como aparecem na tela. O pg é o número da página na coleta. A linha CRIADOR segue GRAVE O CRIADOR CUJO VÍDEO ABRIU: só o criador com o idioma falado conhecido. Se o bloco não couber em uma mensagem, pare no fim de um tema, espere "continue" e siga sem repetir linhas; o FIM vai só na última.`
}

const END_OF_SESSION = `AO FIM DE CADA SESSÃO
Grave no app primeiro, se der; se não der, entregue o bloco da sessão. Depois:
- Falta item e há página na coleta: diga "Sessão terminada (são 4, ou 5 se alguma parou antes). Copie o prompt de novo no app e cole em uma conversa nova" e, se não gravou no app, acrescente "com os blocos já entregues abaixo dele".
- Nada falta, ou as ${INSTAGRAM_PAGE_LIMITS.grok} páginas acabaram: se gravou no app, diga "Vá ao Claude Code com o prompt da etapa 2". Se não gravou, diga "Cole todos os blocos no Claude Code, abaixo do prompt da etapa 2".`

export function buildInstagramGrokPrompt(input: InstagramPromptInput): string {
  const { collection } = input

  return [
    'ETAPA 1 DE 2 (Grok): tudo o que exige login no Instagram',
    INSTAGRAM_CONTEXT,
    `OBJETIVO
Juntar, por tema, os links de posts reais e os números que só aparecem com login: a aba de vídeos das sete contas e de criadores, as marcações das marcas e as hashtags de 24 temas (gravar, transcrever e resumir reuniões e assuntos vizinhos). Quem abre os posts, assiste aos vídeos, confirma o tema, lê os comentários e escreve a análise é o Claude, depois.`,
    `ENTRADAS
Nenhuma além deste texto. Se a pessoa colou no fim um ou mais BLOCO DA ETAPA 1, é uma continuação: a sessão é a seguinte à do último bloco, a data da linha coleta: é a mesma do primeiro bloco colado (não a de hoje) e a aprovação de contas e hashtags já foi feita, sem perguntar de novo; não releia o que está neles, some as páginas já usadas, siga pelo que está em FALTA e, se alcançar o app, grave no app o que ainda não estiver lá.`,
    INSTAGRAM_OLD_PROMPT_RULES,
    buildInstagramCollectionOpening({
      ...input,
      openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
    }),
    buildInstagramReadSoFar(collection),
    buildInstagramRemainingLimits(collection),
    describePosition(collection),
    buildInstagramAccounts(),
    buildInstagramThemes(),
    RULES,
    describeApproval(collection),
    READING_ORDER,
    `NÚMEROS E LINKS
- Copie cada link e cada @ da própria página. Nunca monte de memória. Sem o link, não crie o registro.
- Anote os números como aparecem na tela (129K, 8.210, 1,2 mi), sem arredondar; a conversão da gravação no app está abaixo.
- As visualizações que você lê são as da aba de vídeos, com login.`,
    INSTAGRAM_VALUE_RULES,
    `${INSTAGRAM_PERSONAL_DATA_RULES}
- Não copie comentários, nem nome ou @ de quem comentou.`,
    INSTAGRAM_CONTENT_RULES,
    describeRecording(input),
    describeCreatorRecording(input),
    buildInstagramGrokBlockFormat(collection),
    END_OF_SESSION,
  ].join('\n\n')
}
