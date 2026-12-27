import { InstagramOpenedBy } from '@/api/models/instagram'
import {
  buildInstagramAccounts,
  buildInstagramCollectionOpening,
  buildInstagramCollectionPath,
  buildInstagramCompetitorsUrl,
  buildInstagramReadSoFar,
  buildInstagramRemainingLimits,
  listUnlinkedInstagramAccounts,
  buildInstagramThemes,
  INSTAGRAM_CONTENT_RULES,
  INSTAGRAM_CONTEXT,
  INSTAGRAM_CREATOR_CONNECTIONS_RULE,
  INSTAGRAM_CREATOR_FOUND_THROUGH_RULE,
  INSTAGRAM_OLD_PROMPT_RULES,
  INSTAGRAM_PAGE_LIMITS,
  INSTAGRAM_PERSONAL_DATA_RULES,
  INSTAGRAM_VALUE_RULES,
  type InstagramPromptCollection,
  type InstagramPromptInput,
} from '@/layout/utils/prompts/instagram-prompt-text'
import {
  buildInstagramClaudeSessionExample,
  buildInstagramPostExample,
} from '@/layout/utils/prompts/instagram-claude-example'
import { buildInstagramCommentsExample } from '@/layout/utils/prompts/instagram-comments-example'
import { buildInstagramCreatorExample } from '@/layout/utils/prompts/instagram-creator-example'
import { buildInstagramExternalPageExample } from '@/layout/utils/prompts/instagram-external-page-example'
import { buildInstagramSessionExample } from '@/layout/utils/prompts/instagram-session-example'
import { RESEARCH_CHAPTERS, RESEARCH_QUESTION_COUNT } from '@/pages/instagram/utils/research-questions'

const EXAMPLE_DATE = '2000-01-01'

const VIDEOS_LIMIT = 300

const LOCAL_FOLDER_PREFIX = 'pesquisa-instagram-'

const LIMITS = `LIMITES DESTA ETAPA (na coleta inteira, somando as conversas)
- Instagram sem login: no máximo ${INSTAGRAM_PAGE_LIMITS.claudeInstagram} páginas (14 de perfis + 360 dos temas + 84 das marcas + 30 de comentários + 12 de reserva).
- Vídeos assistidos: no máximo ${VIDEOS_LIMIT} (84 das marcas e 216 dos temas, 9 por tema).
- Fora do Instagram: no máximo ${INSTAGRAM_PAGE_LIMITS.external} páginas, só gratuitas, públicas e sem cadastro. Buscar não conta como página; abrir conta, mesmo que não carregue.
- Espere pelo menos 5 segundos entre uma página do Instagram e outra.
- Nunca faça login nem use a conta de ninguém no Instagram. Pare de abrir o Instagram no primeiro pedido de login, verificação ou aviso de limite, sem contornar: o que foi lido fica gravado, o texto do aviso vai em notice e a parte A pode seguir.
- Só leia. Não curta, não comente, não siga, não mande mensagem, não salve e não publique nada.`

const WORK_ORDER = `Quais links ler: GET do endereço da coleta seguido de /links devolve, em selected, os códigos já escolhidos pela regra (5 primeiros vídeos de cada hashtag, 3 mais vistos de cada criador, 12 recentes de cada marca e até 48 das marcações). Leia esses, sem trocar pelos que parecem melhores; o endereço de cada um está em links, pelo code. Não se sabe como o Instagram ordena uma grade: não chame esses posts de "os melhores do tema".

A. Fora do Instagram (até ${INSTAGRAM_PAGE_LIMITS.external} páginas), antes do resto, porque as promessas e os motivos dos clientes orientam a leitura dos posts. Compare o Instagram que o site de cada marca mostra com a conta confirmada. Se forem diferentes, avise a pessoa, deixe essa conta para o fim e siga com as outras. Se a pessoa mantiver a conta, leia-a no fim; se trocar, grave a certa como perfil e registre em notMeasured "conta trocada; falta o Grok ler"; sem resposta, "conta não confirmada". Grave cada página no app logo depois de ler, inclusive a que não abriu (GRAVE CADA PÁGINA DE FORA).
B. Perfis das sete contas (14 páginas): instagram.com/{conta}/embed/ (cerca de 6 posts, com data, curtidas, comentários, legenda, coautores e aviso de parceria paga) e o perfil comum, para os posts, a bio, o link e os nomes dos destaques, se aparecerem sem login. São os 12 posts mais recentes de cada conta, dos últimos 6 meses; se o perfil público mostrar menos de 12, complete com os vídeos mais recentes da aba que o Grok leu.
C. Posts dos temas (360 páginas, cerca de 15 por tema), um tema por vez, primeiro os da categoria (1, 2, 7, 8, 9, 10), depois os outros na ordem do número, em lotes de até 20 vídeos.
- Nas hashtags e nos criadores entram só vídeos dos últimos 12 meses, pela data calculada do código, sem abrir.
- A busca na web da parte A só completa o tema em que faltarem links (origin "web-search").
- Quem confirma o tema é você, na legenda ou na fala.
- Cada post é gravado uma vez, pelo link, com todos os temas dele.
- Vídeos: 9 por tema, alternando idioma e caminho (hashtag, criador, marcação), na ordem em que os links foram escolhidos. O post lido e não assistido vai como "não assistido".
D. Concorrentes:
1. Posts (84 páginas): os 12 de cada conta, e assista a todos os vídeos entre eles. O que sobrar dos 84 vídeos (carrossel e foto) vai para posts de temas ainda não assistidos, categoria primeiro.
2. Comentários (30 páginas), depois de todos os posts de uma conta: até 4 posts por conta (28 páginas), só entre os que têm pelo menos 3 comentários: os 2 de melhor resultado e os 2 mais comentados entre os demais. As outras 2 páginas vão para vídeos da categoria fora das marcas. Grave os de cada post (GRAVE OS COMENTÁRIOS), também quando sem login não aparecerem. O total do post vai em facts.comments.
3. Feche a lista de criadores: até 20 em português e 20 em inglês, e grave cada um no app (GRAVE CADA CRIADOR), com o caminho por onde foi achado e o link do vídeo. Fica fora da lista o criador cujo vídeo não trata de reunião nem de um concorrente; o vídeo dele continua no acervo se servir a outro tema. Quem fala das marcas em outro idioma também é gravado, com language "other", fora dos 20 de cada idioma.
E. Sobra, nesta ordem, sem passar dos tetos: temas com menos de 5 posts; o idioma com menos posts em cada tema; comentários de vídeos da categoria.
F. Análise: responda às perguntas.`

const EXTERNAL_READING = `O QUE LER FORA DO INSTAGRAM (o número é de páginas; entre colchetes, a pergunta)
- 12: página inicial e de preços das 6 marcas e o link do Instagram que o site mostrar: promessa, público, preço, limite do plano gratuito [1.2]
- 6: recursos e preços do Google Meet, Zoom e Teams, com plano e idiomas [1.3]
- 8: sites em português e ferramentas brasileiras [1.1]
- 2: estudos sobre o crescimento do interesse, de autores diferentes, com ano, país e método [1.4]
- 12: avaliações, 2 sites por marca, com boas e ruins em quantidade parecida [2.1, 2.2, 2.4]
- 12: conversas públicas, 6 em português e 6 em inglês [2.1, 2.2, 2.4]
- 12: casos de software no Instagram, dentro e fora da categoria, só de fonte que cite o Instagram, com o que foi medido, quem declarou e o que deu errado [3.5, 4.1]
- 8: estudos de 2025 ou 2026 sobre resultado e público no Instagram, e o que o próprio Instagram declara sobre distribuição [4.2, 4.4]
- 4: regras oficiais (Conar, Meta e órgãos do Reino Unido e dos Estados Unidos) sobre publicidade com criadores e uso de voz ou marca de terceiros; não é parecer jurídico [4.3]
- 6: programas de criadores das 6 marcas: quanto e como pagam e o que exigem [6.3]
- 10: criadores, vídeos da categoria e posts para tema em que faltem links, achados pela busca [3.4, 6.4]
- 8: reserva
Se não couber, corte nesta ordem: a pergunta 1.4; depois os estudos de resultado e de público, de 8 para 4 páginas. Avaliações e conversas não se cortam.
Página que pede login, mostra verificação ou recusa a leitura: não contorne e não abra de novo nesta coleta. Grave a página com o motivo em unavailableReason e tente outra do mesmo grupo.
Cada afirmação de fora guarda: endereço | quem publicou (em avaliação e conversa, o site, nunca a pessoa) | data da publicação | data da leitura | amostra | trecho curto | mercado (Brasil, exterior ou os dois). Número que a empresa publica sobre si leva isSelfDeclared true.`

const VIDEO_READING = `COMO LER UM POST SEM LOGIN
- Abra instagram.com/p/{código}/embed/captioned/ (ou /reel/{código}/embed/captioned/). O JSON está na string contextJSON, em gql_data.shortcode_media: video_url, video_duration, video_view_count, edge_liked_by.count, edge_media_to_comment.count, edge_media_to_caption e, em carrossel, edge_sidecar_to_children. Foto pode vir sem contextJSON: leia do HTML.
- A data não vem na página. Calcule pelo código: converta o código de base64 (A-Z a-z 0-9 - _) em número; o instante em milissegundos é (número >> 23) + 1314220021721. É um indício, não um contrato.
- O endereço do vídeo vence em 1 a 4 dias: baixe no mesmo lote em que abrir a página. Sem video_url, o motivo é "a página pública não entregou o vídeo".

COMO ASSISTIR A UM VÍDEO
- Folha de quadros com ffmpeg: quadros em 0, 1, 2 e 3 segundos, depois a cada 5 segundos e no fim.
- Transcreva a fala na sua máquina com um modelo gratuito (testado: faster-whisper, modelo small, int8), sempre com filtro de voz, porque sem ele o modelo inventa falas.
- Vídeo com mais de 3 minutos: leia só o primeiro minuto e os 30 segundos finais e diga "lido em parte" em whatHappens. A fala é transcrita inteira mesmo assim.
- Apague vídeo, áudio e quadros ao fim de cada lote de até 20 vídeos, e grave o lote no app antes de começar o próximo.`

const CALCULATION_RULES = `REGRAS DE CÁLCULO (para as respostas)
- "Normal" é a mediana da própria conta, só com posts do mesmo formato e pelo menos 5 medidos. Vídeo usa visualizações; carrossel, curtidas mais comentários; foto, curtidas.
- "Vezes o normal" de um vídeo usa só a aba de vídeos com login, no normal e no vídeo comparado; vídeo que não está na aba lida é "não medido". Visualizações de cada post, por seguidor e a ordem do acervo usam só a página pública. Nunca misture as duas leituras.
- Ficam fora do normal e dos padrões: post fixado, post em conjunto publicado por outra conta e post com menos de 7 dias.
- Certeza alta: duas fontes independentes que concordam, ou um padrão em três marcas ou perfis de donos diferentes (a página oficial basta para o que a marca promete e cobra). Baixa: uma fonte só, ou fonte que vende o produto. Média: o resto. Situação ou motivo de cliente só vira padrão com 5 menções em 2 fontes.`

const PACE = `PARA NÃO ENCHER A CONVERSA
São cerca de 15 lotes de vídeos, e as imagens não cabem todas em uma conversa. Se puder usar subagentes, entregue um lote a cada um, um por vez, e receba de volta só a confirmação do que foi gravado e a lista das páginas que ele abriu, com o endereço de cada uma, que vão em pages da sessão (sem ela, o limite de ${INSTAGRAM_PAGE_LIMITS.claudeInstagram} é contado a menos): os limites de páginas e os 5 segundos valem para a soma. Se não puder, grave cada lote e siga. Antes da análise, releia o que está gravado, não a conversa. Se a conversa encher, peça para a pessoa copiar o prompt de novo no app e colar em uma conversa nova.`

const RESPONSE = `RESPOSTA NO FIM (gravada em analise.md, na pasta local, porque o app ainda não aceita as respostas)
- Primeiro, as respostas das perguntas centrais, cada uma em até duas frases, com mercado (Brasil, exterior ou os dois), certeza e tamanho da amostra.
- Depois, por capítulo e por pergunta: resposta, certeza, evidência com links, amostra e o que não deu para saber, com o motivo. Não entregue resposta sem certeza e sem evidência.
- Pergunta sem dado vai como "não respondida": diga o motivo, que leitura a responde e em que etapa. Não ponha número de exemplo.
- Por fim: o que falta ler, por conta, criadores, categoria e fontes, e se quem completa é o Claude ou o Grok; páginas e vídeos usados de cada limite.`

function describeWorkOrder(collection: InstagramPromptCollection | null) {
  const unlinked = listUnlinkedInstagramAccounts(collection)
  const isEveryAccountLinked = unlinked.length === 0
  const opening = isEveryAccountLinked
    ? 'Faça as partes em sequência, sem parar para pedir aprovação: contas e hashtags já foram aprovadas na etapa 1. Pule o que já está gravado.'
    : `Faça as partes em sequência, sem parar para pedir aprovação. Pule o que já está gravado.
CONTAS SEM CONFIRMAÇÃO NO APP (falta a etapa 1): ${unlinked.map((handle) => `@${handle}`).join(', ')}. Sai desta lista a conta que um bloco colado confirmar e você gravar com competitorId, e a da marca que o app já tiver confirmado com outro @. Para as que ficarem: não faça a parte B nem os posts e comentários da parte D, avise a pessoa que falta a etapa 1 e siga com o resto.`

  return `ORDEM DO TRABALHO
${opening}
${WORK_ORDER}`
}

function describeQuestions() {
  const chapters = RESEARCH_CHAPTERS.map(({ label, questions }) =>
    [
      label,
      ...questions.map(
        ({ id, question, isCentral }) => `${id} ${question}${isCentral ? ' (central)' : ''}`,
      ),
    ].join('\n'),
  )

  return `PERGUNTAS (${RESEARCH_QUESTION_COUNT})
${chapters.join('\n')}`
}

function nextPosition(collection: InstagramPromptCollection | null) {
  const stepTwo = collection?.progress.steps.find(({ step }) => step === 2)
  const pages = collection?.progress.pages
  const usedPages = (pages?.claudeInstagram.used ?? 0) + (pages?.external.used ?? 0)

  return { session: (stepTwo?.sessions ?? 0) + 1, page: usedPages + 1 }
}

function describePosition(collection: InstagramPromptCollection | null) {
  const { session, page } = nextPosition(collection)
  const posts = collection?.progress.posts

  return `ONDE VOCÊ COMEÇA
A sua sessão é a ${session} da etapa 2 e a próxima página desta etapa é a de número ${page}.
Posts já gravados: ${posts?.total ?? 0} no acervo (${posts?.partial ?? 0} com campo não medido) e ${posts?.discarded ?? 0} descartados. Links escolhidos pela regra: ${collection?.links.selected.length ?? 0}, dos quais ${posts?.awaitingRead ?? 0} esperam leitura. Se o app mostrar mais do que isto, vale o app.`
}

function describeFolder(collection: InstagramPromptCollection | null) {
  const startedAt = collection?.progress.startedAt
  const name = startedAt
    ? `${LOCAL_FOLDER_PREFIX}${startedAt}`
    : `${LOCAL_FOLDER_PREFIX} seguido da data de início da coleta (o startedAt, em ano-mês-dia)`

  return `PASTA LOCAL
- Use uma pasta por coleta: ${name}. Ela fica fora do git: se estiver dentro de um repositório, confira que o git a ignora antes de gravar nela, e nunca a inclua em commit.
- Ela serve só para o material temporário dos vídeos, para as ${RESEARCH_QUESTION_COUNT} respostas, que o app ainda não aceita, e para o que o app recusou.
- Posts, comentários, criadores e páginas de fora são gravados no app, não na pasta.
- Entrega que o app não aceitou (fora do ar ou erro) é guardada na pasta, gravada assim que o app voltar e então apagada. O app vale mais que a pasta, para não haver duas versões da mesma coleta.
- Não apague a pasta enquanto houver nela algo que o app não guardou.`
}

function describeBlockRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const example = buildInstagramSessionExample({
    collectionStartedAt: EXAMPLE_DATE,
    session: 1,
    firstPage: 1,
  })

  const idNote = input.collection
    ? ''
    : '\n{id da coleta}, nos endereços abaixo, é o id devolvido na abertura da coleta.'

  return `PRIMEIRO: SE HOUVER BLOCO DA ETAPA 1 COLADO, GRAVE-O
O Grok normalmente grava direto no app. Só quando ele não alcançou o app a pessoa cola no fim deste texto um ou mais BLOCO DA ETAPA 1. Antes de qualquer leitura:${idNote}
- Bloco sem a linha FIM, ou com menos linhas de registro que o TOTAL DE REGISTROS, está cortado: peça para a pessoa colar de novo. Não complete de memória.
- Um bloco é uma sessão: PUT ${path}/steps/1/sessions/{número da sessão escrito no bloco}, com o corpo em JSON. collectionStartedAt é a data da linha "coleta:" do bloco.
- Sessão que o app já tem não se reenvia com outro valor: resposta 409 por valor divergente significa que o gravado vale.
- CONTA vira registro profile, HASHTAG vira hashtag, LINK, MARCACAO e ITEM viram link, VIDEO preenche openedVideo do link dele, NÃO MEDIDO vai em notMeasured, AVISO em notice e FALTA em missing. Cada linha PAGINA entra em pages, com number (o pg), url (o link) e place "instagram". Bloco sem nenhuma linha PAGINA: cada pg citado entra em pages, uma vez só, com number (o pg), place "instagram" e url igual ao endereço do Instagram que aquela linha leu (a aba de vídeos, as marcações ou a hashtag).
- Linha CRIADOR não entra na sessão: é um PUT ${path}/creators/{@ de autor, sem o @ e em minúsculas}, depois das sessões, como em GRAVE CADA CRIADOR. data_hora vira readAt e foundAt; idioma_falado vira language, sem trocar; achado_por, fonte e link viram kind, source e url de foundThrough; ligacoes vira connections, cada uma com o link dela em url e data_hora em readAt ("nenhuma" é [], "não visto" é null); parceria_paga vira hasPartnershipNotice ("sim" é true, "não" é false, "não visto" é null); aba vira profileUnavailable ("aberta" é false, "fechada ou removida" é true, "não aberta" é null). Todo campo vazio leva motivo em notMeasured.
- Ids das marcas para competitorId: GET ${buildInstagramCompetitorsUrl(input)}. Conta confirmada leva competitorId e confirmationEvidence; o @ vai sem o @.
- Números viram inteiros (129K vira 129000; 8.210 vira 8210; 1,2 mi vira 1200000). recordCount é o número de itens de records, e end é true.
Exemplo do corpo de uma sessão da etapa 1 (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

function describeSessionRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const { session, page } = nextPosition(input.collection)
  const example = buildInstagramClaudeSessionExample({
    collectionStartedAt: EXAMPLE_DATE,
    session,
    firstPage: page,
  })

  return `GRAVE A SESSÃO DA ETAPA 2
PUT ${path}/steps/2/sessions/${session}, ao fim de cada lote e antes de parar. Uma conversa é uma sessão: repita o mesmo número; conversa nova usa o número seguinte ao último gravado.
- Sessão nova responde 201; repetida responde 200. Resposta 400 INSTAGRAM_BLOCK_TRUNCATED: recordCount tem de ser o número de itens de records, e end tem de ser true.
- pages: toda página aberta, com number (em sequência), url e place: "instagram" ou "external". É daqui que o app conta os limites: página que não entra aqui não é contada. Não repita um número com outro endereço.
- Ao reenviar a sessão, atualize readAt e mande a lista completa de notMeasured, notice e missing: a leitura mais nova substitui a anterior.
- missing: o que ainda falta ler, com part e reason. Lista vazia quando não faltar leitura.
- records fica vazio, salvo conta trocada ou corrigida (registro profile, como no exemplo da etapa 1).
- collectionStartedAt é o startedAt da coleta; step é 2; readAt é a data e a hora, com o fuso.
Exemplo do corpo (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

function describePostRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const example = buildInstagramPostExample({
    readDate: input.collection?.progress.startedAt ?? EXAMPLE_DATE,
  })

  return `GRAVE CADA POST
PUT ${path}/posts/{código}, um por post, no lote em que foi lido. O código é o que vem depois de /p/ ou /reel/ no link. 201 é post novo; 200 completou um já gravado.
- Antes de ler um post: GET ${path}/posts/{código}. 404 INSTAGRAM_POST_NOT_FOUND quer dizer que não está gravado. Se estiver, complete só o que está vazio.
- Obrigatórios: link, readAt (data e hora com fuso), publishedAt (ano-mês-dia ou data e hora), publishedAtSource ("link-code" quando calculada pelo código, "post-page" quando lida da página) e format ("video", "photo" ou "carousel"). Não invente campo.
- account sem @, igual ao perfil gravado. accountType: "brand", "creator" ou "company". language: "pt", "en" ou "other".
- Motivo obrigatório em campo vazio: todo campo sem valor (account, accountType, language, cada um de facts e de claudeReading) vai como null e com o motivo em notMeasured, na chave do campo ("facts.likes", "claudeReading.opening", "accountType"). Campo omitido conta como vazio. Não dê motivo a campo preenchido nem use chave que não seja nome de campo. Lista vazia ([]) é um valor: quer dizer que você olhou e não havia.
- A abertura (facts.firstSentence, claudeReading.openingType e claudeReading.opening) só é preenchida quando o vídeo foi visto. O mesmo vale para screenText, whatHappens, ending, speechLanguage, structure e whyItWorked. Post não assistido: null em cada um, com o motivo "não assistido".
- openingType é um destes: "cena ou piada", "problema do público", "pergunta", "número ou resultado", "como fazer ou lista", "opinião", "produto na tela" ou "outro".
- facts.publicPageViews, likes e comments vêm da página pública, como números inteiros. Curtidas ocultas: null, com o motivo "curtidas ocultas pela conta".
- facts.speech é a fala inteira de todo vídeo assistido, de qualquer conta, com os tempos: lista de {"startSeconds", "endSeconds", "text"}. Sem fala, e em foto e carrossel, mande null com o motivo. Nunca mande [] no lugar do motivo: a lista vazia fica gravada e a fala enviada depois recebe 409.
- facts.asksForWordComment: true quando o vídeo assistido pede para comentar uma palavra; false quando foi assistido e não pede; vídeo não assistido, null com o motivo "não assistido"; foto e carrossel, null com o motivo "não é vídeo".
- Ao completar um post já gravado, mande em facts.speech e em facts.asksForWordComment o valor ou o motivo, mesmo que você vá completar outro campo: post antigo não tem os dois, e sem eles a resposta é 400.
- caption: fora das sete contas, só um trecho.
- topics: obrigatório fora das sete contas, com topic (o código do tema), confirmed, reason (sempre preenchido), origin ("hashtag", "video-tab", "tagged" ou "web-search") e source (a hashtag sem #, o @ sem @ ou o endereço achado). Cada tema uma vez por post. Post que não trata do tema buscado nem de outro dos 24: grave com o tema buscado e confirmed false, com o porquê; ele fica fora do acervo e conta como conferido e descartado.
- Post apagado ou indisponível: unavailableSince com a data.
- Resposta 409 INSTAGRAM_PART_ALREADY_SAVED: o que já está gravado vale; tire os campos apontados e reenvie o resto. Resposta 400: corrija o campo apontado, sem inventar valor para passar.
Exemplo do corpo (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

function describeCommentsRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const example = buildInstagramCommentsExample({
    readDate: input.collection?.progress.startedAt ?? EXAMPLE_DATE,
  })

  return `GRAVE OS COMENTÁRIOS
PUT ${path}/posts/{código}/comments, um por post, depois de gravar o post (sem ele a resposta é 404). 201 é a primeira leitura gravada; 200 completou.
- Antes: GET ${path}/posts/{código}. Em commentReading está o que já foi gravado.
- Obrigatórios: readAt (data e hora com fuso) e comments.
- Cada comentário: number (1, 2, 3, na ordem em que apareceu), text, kind, subject (o assunto, ou null) e toolMentioned (a ferramenta citada, ou null). kind é um destes: "question", "usage", "objection", "praise", "joke-reaction" ou "spam".
- number é a chave do comentário: número já gravado não recebe outro comentário (409). Comentário novo usa o número seguinte ao último.
- Tire os @nomes do text antes de gravar. text, subject, toolMentioned e o motivo não aceitam @: nome de ferramenta vai sem @. Nunca grave quem escreveu.
- Sem login os comentários não apareceram: "comments": null e o motivo em notMeasured.comments. Apareceu a lista e ela está vazia: "comments": [], sem motivo.
- Resposta 409: o gravado vale; tire o que foi apontado e reenvie o resto.
Exemplo do corpo (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

function describeCreatorRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const example = buildInstagramCreatorExample({
    readDate: input.collection?.progress.startedAt ?? EXAMPLE_DATE,
  })

  return `GRAVE CADA CRIADOR
PUT ${path}/creators/{@ do criador, sem o @ e em minúsculas}, um por criador. 201 é criador novo; 200 completou um já gravado. Conta de marca concorrente não é criador (400).
- Antes: GET ${path}/creators. No criador que o Grok já gravou, repita o language gravado (ele não se corrige depois: valor diferente é 409) e mande só o que falta. O que já está gravado, com valor ou com motivo, pode ser omitido.
- Obrigatórios em todo envio: readAt (data e hora com fuso), language ("pt", "en" ou "other": o do vídeo que trouxe o criador ou, vindo de uma lista, o da lista) e foundThrough, com ao menos um caminho (ao completar, pode repetir o gravado).
${INSTAGRAM_CREATOR_FOUND_THROUGH_RULE}
- accountType: "brand", "creator" ou "company". area: "sales", "productivity", "career", "technology" ou "other". areaDetail (a área como a fonte descreve) e audience (para quem fala): até 200 caracteres e sem @; nome de ferramenta e de público vai sem @.
- profileUnavailable: false quando o perfil abriu; true quando está fechado ou foi removido; null, com motivo, quando não foi aberto.
- followers: null com motivo, ou os seis campos do exemplo: value (inteiro), asPublished (como apareceu), readAt, sourceUrl (o endereço de onde saiu), dateOnSource (a data na fonte, ou null) e isInstagramOnly true. Número que soma várias redes: null, com o motivo "a fonte não separa o Instagram".
${INSTAGRAM_CREATOR_CONNECTIONS_RULE}
- hasPartnershipNotice (aviso de parceria no vídeo): sem login é null, com o motivo. Na linha CRIADOR de um bloco do Grok, lida com login, vale o que ela diz.
- Motivo obrigatório em notMeasured para cada um destes que ficar vazio, contando o que já está gravado: accountType, area, areaDetail, audience, profileUnavailable, followers, connections e hasPartnershipNotice. Campo preenchido no envio não leva motivo, e nenhum motivo leva @.
- Resposta 409: o gravado vale; tire os campos apontados e reenvie o resto. Resposta 400: corrija o campo apontado, sem inventar valor para passar.
Exemplo do corpo (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

function describeExternalPageRecording(input: InstagramPromptInput) {
  const path = buildInstagramCollectionPath(input)
  const example = buildInstagramExternalPageExample({
    readDate: input.collection?.progress.startedAt ?? EXAMPLE_DATE,
  })

  return `GRAVE CADA PÁGINA DE FORA
PUT ${path}/external-pages, uma página por chamada, logo depois de ler, inclusive a que não abriu. 201 é página nova; 200 completou.
- Antes: GET ${path}/external-pages. Não releia página gravada e não repita id de fato, que é único na coleta inteira.
- Em todo reenvio use o mesmo endereço, escrito igual: barra final ou parâmetro diferente vira outra página.
- Obrigatórios: url, readAt (data e hora com fuso), kind e facts. kind é um destes: "brand-site", "review", "conversation", "study", "news", "official-rule", "creator-list" ou "other".
- Toda página leva ao menos um fato ou unavailableReason. Página que não abriu (login, verificação, recusa ou erro): unavailableReason com o motivo e "facts": []. Ela não recebe fatos depois.
- publisher é obrigatório quando há fatos. Em "review" e "conversation", é o nome do site, nunca o da pessoa.
- Cada fato: id (F-01, F-02 e assim por diante), statement (a afirmação), excerpt (trecho curto), excerptKind ("quote" ou "paraphrase"), figure (o número, ou null), sample (a amostra), publishedAt, market ("brazil", "abroad" ou "both"), isSelfDeclared (true quando a empresa publica sobre si) e questionIds (os números das perguntas; [] se nenhuma).
- sample, publishedAt, market ou isSelfDeclared vazio: null e o motivo em notMeasured["facts.{id}.{campo}"]. figure null não pede motivo. Campo preenchido não leva motivo.
- Nenhum motivo leva @ de pessoa. Em "review" e "conversation", publisher, statement, excerpt, figure e sample também não.
- Resposta 409: o gravado vale; tire os campos apontados e reenvie o resto. Resposta 400: corrija o campo apontado, sem inventar valor para passar.
Exemplo do corpo (só o formato: os valores são inventados, não os envie nem os copie):
${JSON.stringify(example, null, 2)}`
}

export function buildInstagramClaudePrompt(input: InstagramPromptInput): string {
  const { collection } = input

  return [
    'ETAPA 2 DE 2 (Claude Code): tudo o que não exige login, e a análise',
    INSTAGRAM_CONTEXT,
    `OBJETIVO
Pesquisar fora do Instagram, montar o acervo de posts reais dos 24 temas (até 360) e ler os 12 posts mais recentes de cada uma das sete contas, dentro dos últimos 6 meses; assistir a todos os vídeos entre eles, até ${VIDEOS_LIMIT} (não só aos melhores); ler comentários; e responder às ${RESEARCH_QUESTION_COUNT} perguntas.`,
    `ENTRADAS
O que o Grok leu na etapa 1 está gravado no app. Se ele entregou em texto, os blocos vêm colados no fim deste texto. Se não houver nada do Grok, avise que a etapa 1 vem antes e pergunte se a pessoa quer que você faça só a parte A enquanto isso.`,
    INSTAGRAM_OLD_PROMPT_RULES,
    buildInstagramCollectionOpening({ ...input, openedBy: InstagramOpenedBy.EXTERNAL_PAGES }),
    buildInstagramReadSoFar(collection),
    buildInstagramRemainingLimits(collection),
    describePosition(collection),
    LIMITS,
    buildInstagramAccounts(),
    buildInstagramThemes(),
    describeBlockRecording(input),
    describeFolder(collection),
    describeQuestions(),
    describeWorkOrder(collection),
    EXTERNAL_READING,
    VIDEO_READING,
    INSTAGRAM_VALUE_RULES,
    INSTAGRAM_PERSONAL_DATA_RULES,
    INSTAGRAM_CONTENT_RULES,
    describeSessionRecording(input),
    describePostRecording(input),
    describeCommentsRecording(input),
    describeCreatorRecording(input),
    describeExternalPageRecording(input),
    PACE,
    CALCULATION_RULES,
    RESPONSE,
  ].join('\n\n')
}
