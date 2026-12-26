import { addDays, buildMetrics, buildPostId, buildThirdPartyUrl, EXAMPLE_NOTE, toDate } from './shared'

const PROBLEM_GROUP = 80
const REQUEST_GROUP = 81

const SEARCHES = [
  { query: '"anotar reunião" difícil', kind: 'problem', language: 'pt' },
  { query: '"não lembro o que foi decidido"', kind: 'problem', language: 'pt' },
  { query: '"meeting notes" hate', kind: 'problem', language: 'en' },
  { query: '"forgot the action items"', kind: 'problem', language: 'en' },
  { query: '"reunião sem ata"', kind: 'problem', language: 'pt' },
  { query: '"who is taking notes"', kind: 'problem', language: 'en' },
  { query: '"alguém indica" gravador de reunião', kind: 'recent_request', language: 'pt' },
  { query: '"recommend" meeting recorder', kind: 'recent_request', language: 'en' },
]

const SIGNALS = [
  { kind: 'complaint', topic: 'Decisões perdidas', quote: 'Saí da reunião e ninguém sabe o que ficou combinado.' },
  { kind: 'complaint', topic: 'Decisões perdidas', quote: 'Terceira vez que refazemos a mesma conversa.' },
  { kind: 'question', topic: 'Idioma português', quote: 'Existe algum que entenda português direito?' },
  { kind: 'objection', topic: 'Privacidade e consentimento', quote: 'Não quero um robô gravando meu cliente.' },
  { kind: 'request', topic: 'Integração com CRM', quote: 'Só queria que a ata virasse tarefa sozinha.' },
  { kind: 'complaint', topic: 'Preço', quote: 'Pagar por cabeça para anotar reunião não fecha.' },
]

const REQUESTS = [
  { text: 'Alguém indica um gravador de reunião que funcione em português?', language: 'pt', need: 'Transcrição boa em português' },
  { text: 'Any meeting recorder that works without a bot joining the call?', language: 'en', need: 'Gravar sem bot na chamada' },
  { text: 'Preciso que o resumo vá para o CRM. O que vocês usam?', language: 'pt', need: 'Resumo direto no CRM' },
  { text: 'Looking for a cheap notetaker for a team of five.', language: 'en', need: 'Preço para time pequeno' },
  { text: 'Qual app de ata vocês usam que não precisa instalar nada?', language: 'pt', need: 'Começar sem instalar' },
  { text: 'Which notetaker handles two languages in the same call?', language: 'en', need: 'Dois idiomas na mesma chamada' },
]

const POSTS = [
  { text: 'Saí da reunião e ninguém sabe o que ficou combinado.', textPt: null, language: 'pt', theme: 'Decisões perdidas', opening: 'situation', format: 'text', likes: 310 },
  { text: 'Three meetings today and not a single written decision.', textPt: 'Três reuniões hoje e nenhuma decisão escrita.', language: 'en', theme: 'Decisões perdidas', opening: 'number', format: 'text', likes: 240 },
  { text: 'Quem anota a reunião não participa dela.', textPt: null, language: 'pt', theme: 'Anotação manual', opening: 'opinion', format: 'image', likes: 175 },
  { text: 'Is it just me or do meeting notes die in a doc nobody opens?', textPt: 'Só eu acho que a ata morre num documento que ninguém abre?', language: 'en', theme: 'Ata esquecida', opening: 'question', format: 'video', likes: 120 },
  { text: 'Cinco robôs na mesma call e nenhum humano anotando. Chegamos ao futuro.', textPt: null, language: 'pt', theme: 'Robô na chamada', opening: 'situation', format: 'gif', likes: 520 },
  { text: 'Hot take: if the meeting needs a bot to be remembered, cancel the meeting.', textPt: 'Opinião forte: se a reunião precisa de um robô para ser lembrada, cancele a reunião.', language: 'en', theme: 'Robô na chamada', opening: 'opinion', format: 'text', likes: 410 },
  { text: 'O cliente pediu para desligar a gravação. Desliguei e perdi metade do combinado.', textPt: null, language: 'pt', theme: 'Consentimento', opening: 'situation', format: 'text', likes: 132 },
  { text: 'Always ask before you record. It takes five seconds and saves the deal.', textPt: 'Sempre pergunte antes de gravar. Leva cinco segundos e salva o negócio.', language: 'en', theme: 'Consentimento', opening: 'opinion', format: 'image', likes: 98 },
  { text: 'Passei a tarde atualizando o CRM com o que foi dito em seis chamadas.', textPt: null, language: 'pt', theme: 'CRM desatualizado', opening: 'number', format: 'text', likes: 87 },
  { text: 'Sales reps spend Friday typing what they heard on Monday.', textPt: 'Vendedores passam a sexta digitando o que ouviram na segunda.', language: 'en', theme: 'CRM desatualizado', opening: 'situation', format: 'text', likes: 154 },
  { text: 'Transcrição automática em português ainda escreve o nome do cliente de três jeitos.', textPt: null, language: 'pt', theme: 'Transcrição em português', opening: 'number', format: 'video', likes: 203 },
  { text: 'O resumo da IA disse que eu aprovei um prazo que eu nunca aprovei.', textPt: null, language: 'pt', theme: 'Resumo que inventa', opening: 'situation', format: 'image', likes: 268 },
]

const TERMS = [
  { term: 'ata de reunião', language: 'pt', post: 1 },
  { term: 'o que ficou combinado', language: 'pt', post: 1 },
  { term: 'robô na call', language: 'pt', post: 5 },
  { term: 'desligar a gravação', language: 'pt', post: 7 },
  { term: 'atualizar o CRM', language: 'pt', post: 9 },
  { term: 'meeting notes', language: 'en', post: 4 },
  { term: 'written decision', language: 'en', post: 2 },
  { term: 'notetaker bot', language: 'en', post: 6 },
  { term: 'ask before you record', language: 'en', post: 8 },
]

export function buildCategoryDocument(collectedAt: string) {
  const today = toDate(collectedAt)

  return {
    collectedAt,
    status: 'complete',
    searches: SEARCHES.map((search) => ({ ...search, status: 'done', resultsRead: 20, valid: 2 })),
    signals: SIGNALS.map((signal, index) => ({
      ...signal,
      id: `k${index + 1}`,
      origin: 'category',
      quotePt: null,
      language: 'pt',
      date: addDays(today, -(30 + index * 41)),
      sourceUrl: buildThirdPartyUrl(buildPostId(PROBLEM_GROUP, index + 1)),
      brandReplied: null,
    })),
    posts: POSTS.map(({ likes, ...post }, index) => ({
      ...post,
      url: buildThirdPartyUrl(buildPostId(PROBLEM_GROUP, index + 1)),
      publishedAt: addDays(today, -(30 + index * 41)),
      textTruncated: false,
      metrics: buildMetrics(likes),
      metricsApproximate: false,
    })),
    terms: TERMS.map(({ post, ...term }) => ({
      ...term,
      quoteUrls: [buildThirdPartyUrl(buildPostId(PROBLEM_GROUP, post))],
    })),
    requests: REQUESTS.map((request, index) => ({
      ...request,
      url: buildThirdPartyUrl(buildPostId(REQUEST_GROUP, index + 1)),
      publishedAt: addDays(today, -(3 + index * 4)),
      textPt: null,
      metrics: buildMetrics(24 + index * 9),
      metricsApproximate: false,
    })),
    limits: { postsSeen: 160, notes: EXAMPLE_NOTE, missing: [] },
  }
}

export type XDemoCategoryDocument = ReturnType<typeof buildCategoryDocument>
