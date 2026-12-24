import { X_DEMO_COMPANIES } from './companies'
import { addDays, buildMetrics, buildPostId, buildThirdPartyUrl, buildVideoAnalysis, EXAMPLE_NOTE, isApproximate, toDate, XPeriod } from './shared'

const CREATOR_GROUP = 60
const OUT_OF_FILTER_GROUP = 70
const OPENED_CREATORS = 6
const REPLIES_READ = 6
const CATEGORY_TERMS = ['gravador de reunião', 'resumo de reunião', 'transcrição de chamada', 'AI notetaker', 'meeting recorder', 'meeting summary']

const CREATORS = [
  { handle: 'ex_criadora_ia', language: 'pt', type: 'ai_curator', approach: 'tool_list', followers: 82000, likes: 900, disclosure: 'not_declared' },
  { handle: 'ex_prof_foco', language: 'pt', type: 'productivity', approach: 'tutorial', followers: 31000, likes: 520, disclosure: 'declared' },
  { handle: 'ex_dev_calls', language: 'en', type: 'developer', approach: 'review', followers: 12400, likes: 340, disclosure: 'not_declared' },
  { handle: 'ex_founder_log', language: 'en', type: 'founder', approach: 'opinion', followers: 27000, likes: 280, disclosure: 'unclear' },
  { handle: 'ex_vendas_dia', language: 'pt', type: 'sales_marketing', approach: 'comparison', followers: 8800, likes: 190, disclosure: 'declared' },
  { handle: 'ex_reviewer_kit', language: 'en', type: 'reviewer', approach: 'review', followers: 45000, likes: 160, disclosure: 'declared' },
  { handle: 'ex_aula_viva', language: 'pt', type: 'educator', approach: 'demo', followers: 5200, likes: 90, disclosure: 'not_declared' },
  { handle: 'ex_news_tools', language: 'en', type: 'other', approach: 'news', followers: 2100, likes: 45, disclosure: 'not_declared' },
]

const SIGNALS = [
  { kind: 'question', topic: 'Idioma português', quote: 'Esse entende sotaque?' },
  { kind: 'objection', topic: 'Preço', quote: 'Bonito, mas o plano grátis acaba rápido.' },
  { kind: 'request', topic: 'Integração com CRM', quote: 'Faz um vídeo ligando isso ao CRM?' },
  { kind: 'praise', topic: 'Qualidade da transcrição', quote: 'Uso há um mês e não anoto mais.' },
  { kind: 'complaint', topic: 'Bot na chamada', quote: 'O bot entrou antes de mim na reunião.' },
]

const APPROACH_NOTES = [
  { approach: 'tool_list', howItIsMade: 'Lista de ferramentas com um clipe curto de cada uma.' },
  { approach: 'tutorial', howItIsMade: 'Tela gravada do começo ao fim, com legenda em cada passo.' },
  { approach: 'review', howItIsMade: 'Pessoa fala para a câmera e alterna com a tela do produto.' },
  { approach: 'comparison', howItIsMade: 'Mesma reunião em duas ferramentas, lado a lado.' },
]

type CreatorsInput = {
  period: XPeriod
  collectedAt: string
}

function buildSearches({ period }: CreatorsInput) {
  const terms = [...X_DEMO_COMPANIES.map((company) => company.name), ...CATEGORY_TERMS]
  const halves = [
    { half: 1, start: period.quarters[0].start, end: period.quarters[1].end },
    { half: 2, start: period.quarters[2].start, end: period.quarters[3].end },
  ]

  return terms.flatMap((term) =>
    halves.map(({ half, start, end }) => ({
      query: `${term} filter:videos since:${start} until:${addDays(end, 1)}`,
      half,
      status: 'done',
      resultsRead: 10,
      valid: 2,
    })),
  )
}

function buildCreator(creator: (typeof CREATORS)[number], index: number, today: string) {
  const videos = Array.from({ length: 1 + (index % 3) }, (_, videoIndex) => {
    const likes = Math.round(creator.likes / (videoIndex + 1))
    const opened = videoIndex === 0 && index < OPENED_CREATORS
    const company = X_DEMO_COMPANIES[(index + videoIndex) % X_DEMO_COMPANIES.length]
    const rival = X_DEMO_COMPANIES[(index + videoIndex + 1) % X_DEMO_COMPANIES.length]

    return {
      url: `https://x.com/${creator.handle}/status/${buildPostId(CREATOR_GROUP + index, videoIndex + 1)}`,
      publishedAt: addDays(today, -(25 + index * 17 + videoIndex * 80)),
      text: creator.language === 'pt' ? `Testei ${company.name} numa reunião de verdade` : `I tried ${company.name} on a real call`,
      textPt: creator.language === 'pt' ? null : `Testei ${company.name} numa chamada de verdade`,
      textTruncated: false,
      metrics: buildMetrics(likes),
      metricsApproximate: isApproximate(likes),
      durationSeconds: 45 + index * 12,
      tools: creator.approach === 'comparison' || creator.approach === 'tool_list' ? [company.name, rival.name] : [company.name],
      approach: creator.approach,
      disclosure: creator.disclosure,
      disclosureEvidence: creator.disclosure === 'declared' ? 'O post traz a marca de parceria paga' : null,
      hasAffiliateLink: index % 4 === 1,
      opened,
      repliesRead: opened ? REPLIES_READ : 0,
      video: opened ? buildVideoAnalysis(company.name) : null,
    }
  })

  return {
    handle: creator.handle,
    profileUrl: `https://x.com/${creator.handle}`,
    name: `Criador de exemplo ${index + 1}`,
    bio: 'Perfil fictício de exemplo sobre trabalho e ferramentas.',
    followers: creator.followers,
    followersApproximate: true,
    language: creator.language,
    type: creator.type,
    typeReason: 'A bio e os posts lidos tratam desse assunto.',
    angle: 'Mostra a ferramenta numa reunião comum e diz o que faltou.',
    fitForUs: 'Fala com quem passa o dia em chamada e decide a ferramenta do time.',
    videos,
  }
}

export function buildCreatorsDocument(input: CreatorsInput) {
  const today = toDate(input.collectedAt)
  const creators = CREATORS.map((creator, index) => buildCreator(creator, index, today))
  const openedVideos = creators.flatMap((creator) => creator.videos.filter((video) => video.opened))
  const outOfFilterId = (sequence: number) => buildThirdPartyUrl(buildPostId(OUT_OF_FILTER_GROUP, sequence))

  return {
    collectedAt: input.collectedAt,
    status: 'complete',
    searches: buildSearches(input),
    creators,
    signals: SIGNALS.map((signal, index) => ({
      ...signal,
      id: `v${index + 1}`,
      origin: 'creator_video',
      quotePt: null,
      language: 'pt',
      date: openedVideos[index].publishedAt,
      sourceUrl: openedVideos[index].url,
      brandReplied: null,
    })),
    summary: [
      { claim: 'Lista de ferramentas é o formato com mais reação.', useForUs: 'Entregar um clipe curto que caiba numa lista.' },
      { claim: 'Poucos vídeos avisam que são publicidade.', useForUs: 'Exigir o aviso no que for pago.' },
      { claim: 'A conversa sob os vídeos pergunta por português e preço.', useForUs: 'Mostrar as duas respostas no roteiro.' },
    ].map((item, index) => ({ ...item, evidenceUrls: [openedVideos[index].url] })),
    approachNotes: APPROACH_NOTES,
    outOfFilter: ['Vídeo de sorteio que só cita uma das marcas.', 'Vídeo ensinando a crescer no X.'].map((reason, index) => ({
      url: outOfFilterId(index + 1),
      publishedAt: addDays(today, -(40 + index * 30)),
      text: 'Post de exemplo que ficou fora do filtro.',
      reason,
      metrics: buildMetrics(30),
      metricsApproximate: false,
    })),
    limits: { postsSeen: 240, notes: EXAMPLE_NOTE, missing: [] },
  }
}

export type XDemoCreatorsDocument = ReturnType<typeof buildCreatorsDocument>
