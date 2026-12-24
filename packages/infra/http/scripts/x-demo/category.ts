import { addDays, buildMetrics, buildPostId, buildThirdPartyUrl, EXAMPLE_NOTE, toDate } from './shared'

const PROBLEM_GROUP = 80
const REQUEST_GROUP = 81

const SEARCHES = [
  { query: '"anotar reunião" difícil', kind: 'problem', language: 'pt' },
  { query: '"não lembro o que foi decidido"', kind: 'problem', language: 'pt' },
  { query: '"meeting notes" hate', kind: 'problem', language: 'en' },
  { query: '"forgot the action items"', kind: 'problem', language: 'en' },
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
    requests: REQUESTS.map((request, index) => ({
      ...request,
      url: buildThirdPartyUrl(buildPostId(REQUEST_GROUP, index + 1)),
      publishedAt: addDays(today, -(3 + index * 6)),
      textPt: null,
      metrics: buildMetrics(24 + index * 9),
      metricsApproximate: false,
    })),
    limits: { postsSeen: 120, notes: EXAMPLE_NOTE, missing: [] },
  }
}

export type XDemoCategoryDocument = ReturnType<typeof buildCategoryDocument>
