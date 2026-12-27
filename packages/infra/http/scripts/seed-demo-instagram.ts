import { sendJson } from './send-json'

export const INSTAGRAM_DEMO_BRAND = 'tl;dv'
export const INSTAGRAM_DEMO_BRAND_HANDLE = 'tldv.demo'

export const INSTAGRAM_DEMO_CODES = {
  brand: 'DDemoBrand1',
  citing: 'DDemoCiting',
  portuguese: 'DDemoPortu1',
  english: 'DDemoEngli1',
}

export const INSTAGRAM_DEMO_CREATORS = {
  complete: 'bia.reunioes.demo',
  unreadTab: 'leo.semaba.demo',
  listed: 'sam.lista.demo',
  otherLanguage: 'carla.idioma.demo',
}

export const INSTAGRAM_DEMO_PAGES = {
  pricing: 'https://tldv.example/pricing',
  study: 'https://estudo.example/videos-curtos',
  unopened: 'https://fechada.example/relatorio',
}

const STARTED_AT = '2026-03-10'
const FOLLOWERS_OF_BRAND = 154_000
const PRICE_FACT_ID = 'demo-preco'
const STUDY_FACT_ID = 'demo-estudo'

type DemoPost = {
  code: string
  account: string
  accountType: 'brand' | 'creator'
  language: 'pt' | 'en'
  topic: string
  likes: number
  firstSentence: string
  mentionedBrands: string[]
  asksForWordComment: boolean
}

const POSTS: DemoPost[] = [
  {
    code: INSTAGRAM_DEMO_CODES.brand,
    account: INSTAGRAM_DEMO_BRAND_HANDLE,
    accountType: 'brand',
    language: 'en',
    topic: 'ai-meeting-notes',
    likes: 340,
    firstSentence: 'Stop writing meeting notes by hand',
    mentionedBrands: [],
    asksForWordComment: false,
  },
  {
    code: INSTAGRAM_DEMO_CODES.citing,
    account: INSTAGRAM_DEMO_CREATORS.complete,
    accountType: 'creator',
    language: 'pt',
    topic: 'minutes-and-summary',
    likes: 910,
    firstSentence: 'Comente ata que eu mando o passo a passo',
    mentionedBrands: [INSTAGRAM_DEMO_BRAND],
    asksForWordComment: true,
  },
  {
    code: INSTAGRAM_DEMO_CODES.portuguese,
    account: INSTAGRAM_DEMO_CREATORS.complete,
    accountType: 'creator',
    language: 'pt',
    topic: 'transcription',
    likes: 120,
    firstSentence: 'Como faço a ata em um minuto',
    mentionedBrands: [],
    asksForWordComment: false,
  },
  {
    code: INSTAGRAM_DEMO_CODES.english,
    account: INSTAGRAM_DEMO_CREATORS.unreadTab,
    accountType: 'creator',
    language: 'en',
    topic: 'transcription',
    likes: 75,
    firstSentence: 'Your transcript is ready before you leave the room',
    mentionedBrands: [],
    asksForWordComment: false,
  },
]

function makePost(post: DemoPost) {
  return {
    link: `https://www.instagram.com/reel/${post.code}/`,
    readAt: `${STARTED_AT}T12:00:00-03:00`,
    account: post.account,
    accountType: post.accountType,
    language: post.language,
    publishedAt: '2026-02-20',
    publishedAtSource: 'post-page',
    format: 'video',
    topics: [
      { topic: post.topic, confirmed: true, reason: 'O vídeo de exemplo trata do tema', origin: 'hashtag', source: 'atadereuniao' },
    ],
    facts: {
      followers: post.accountType === 'brand' ? FOLLOWERS_OF_BRAND : 1200,
      publicPageViews: 5400,
      likes: post.likes,
      comments: 12,
      durationSeconds: 31,
      firstSentence: post.firstSentence,
      caption: 'Legenda do vídeo de exemplo',
      captionHashtags: ['atadereuniao'],
      mentionedBrands: post.mentionedBrands,
      screenText: 'Texto na tela do exemplo',
      whatHappens: 'A pessoa mostra a ata pronta',
      ending: 'Convite para testar',
      speechLanguage: post.language,
      speech: [{ startSeconds: 0, endSeconds: 4, text: post.firstSentence }],
      asksForWordComment: post.asksForWordComment,
    },
    claudeReading: {
      openingType: 'problema do público',
      opening: 'Abre pelo problema da ata',
      structure: 'Problema, demonstração e convite',
      whyItWorked: 'Mostra o resultado cedo',
      comparedWith: 'Acima do normal da conta',
      tone: 'didactic',
      usesHumor: false,
      videoKind: 'demo',
      productMoment: 'before-end',
      whoAppears: 'one-person',
      speechOrText: 'speech-and-text',
      endingType: 'free-trial',
      narrowSubjects: ['ata em português no celular'],
    },
    notMeasured: {},
  }
}

type DemoCreator = {
  handle: string
  language: 'pt' | 'en' | 'other'
  foundThrough: { kind: string; source: string; url: string | null }
  isComplete: boolean
}

const CREATORS: DemoCreator[] = [
  {
    handle: INSTAGRAM_DEMO_CREATORS.complete,
    language: 'pt',
    foundThrough: { kind: 'hashtag', source: 'atadereuniao', url: null },
    isComplete: true,
  },
  {
    handle: INSTAGRAM_DEMO_CREATORS.unreadTab,
    language: 'en',
    foundThrough: { kind: 'hashtag', source: 'meetingnotes', url: null },
    isComplete: false,
  },
  {
    handle: INSTAGRAM_DEMO_CREATORS.listed,
    language: 'en',
    foundThrough: { kind: 'external-list', source: 'Lista de exemplo', url: 'https://lista.example/criadores' },
    isComplete: false,
  },
  {
    handle: INSTAGRAM_DEMO_CREATORS.otherLanguage,
    language: 'other',
    foundThrough: { kind: 'web-search', source: 'notas de reunion', url: null },
    isComplete: false,
  },
]

function makeCreator(creator: DemoCreator) {
  const readAt = `${STARTED_AT}T13:00:00-03:00`
  const profile = creator.isComplete
    ? {
        area: 'productivity',
        areaDetail: 'rotina de reuniões',
        audience: 'quem lidera times remotos',
        profileUnavailable: false,
        followers: {
          value: 56_700,
          asPublished: '56,7 mil',
          readAt: STARTED_AT,
          sourceUrl: 'https://lista.example/criadores',
          dateOnSource: '2026-03',
          isInstagramOnly: true,
        },
        connections: [{ kind: 'tag', brand: INSTAGRAM_DEMO_BRAND, url: 'https://lista.example/parceria', readAt }],
        hasPartnershipNotice: true,
        notMeasured: {},
      }
    : {
        notMeasured: Object.fromEntries(
          ['area', 'areaDetail', 'audience', 'profileUnavailable', 'followers', 'connections', 'hasPartnershipNotice'].map(
            (field) => [field, 'o perfil não foi aberto'],
          ),
        ),
      }

  return {
    readAt,
    language: creator.language,
    accountType: 'creator',
    foundThrough: [{ ...creator.foundThrough, foundAt: readAt }],
    ...profile,
  }
}

function makeVideoTabLinks(handle: string) {
  return [INSTAGRAM_DEMO_CODES.citing, INSTAGRAM_DEMO_CODES.portuguese].map((code, index) => ({
    type: 'link',
    origin: 'video-tab',
    source: handle,
    position: index + 1,
    format: 'video',
    link: `https://www.instagram.com/reel/${code}/`,
    videoTabViews: 8000 - index * 3000,
    videoTabViewsReason: null,
    openedVideo: null,
  }))
}

function makeSession(step: 1 | 2, records: object[]) {
  return {
    collectionStartedAt: STARTED_AT,
    step,
    session: 1,
    readAt: `${STARTED_AT}T1${step}:00:00-03:00`,
    pages: [{ number: 1, url: 'https://www.instagram.com/explore/tags/atadereuniao/', place: 'instagram' }],
    records,
    notMeasured: [],
    notice: null,
    missing: [],
    recordCount: records.length,
    end: true,
  }
}

const EXTERNAL_PAGES = [
  {
    url: INSTAGRAM_DEMO_PAGES.pricing,
    kind: 'brand-site',
    publisher: INSTAGRAM_DEMO_BRAND,
    unavailableReason: null,
    facts: [
      {
        id: PRICE_FACT_ID,
        statement: 'O plano pago de exemplo começa em 18 dólares por mês',
        excerpt: '$18 per user per month',
        excerptKind: 'quote',
        figure: '$18',
        sample: 'página de preço',
        publishedAt: '03/2026',
        market: 'abroad',
        isSelfDeclared: true,
        questionIds: ['3.1'],
        hasBrand: true,
      },
    ],
  },
  {
    url: INSTAGRAM_DEMO_PAGES.study,
    kind: 'study',
    publisher: 'Estudo de exemplo',
    unavailableReason: null,
    facts: [
      {
        id: STUDY_FACT_ID,
        statement: 'Vídeos curtos alcançam mais gente que fotos',
        excerpt: 'Os vídeos curtos tiveram o dobro do alcance',
        excerptKind: 'paraphrase',
        figure: '2x',
        sample: '1.000 contas',
        publishedAt: '01/2026',
        market: 'abroad',
        isSelfDeclared: false,
        questionIds: ['5.1'],
        hasBrand: false,
      },
    ],
  },
  {
    url: INSTAGRAM_DEMO_PAGES.unopened,
    kind: 'news',
    publisher: null,
    unavailableReason: 'a página pede cadastro',
    facts: [],
  },
]

const COMMENTS = [
  { number: 1, text: 'Qual ferramenta grava a reunião?', kind: 'question', subject: 'gravação', toolMentioned: INSTAGRAM_DEMO_BRAND },
  { number: 2, text: 'ata', kind: 'usage', subject: 'pedido do passo a passo', toolMentioned: null },
]

const NO_SOURCES = { posts: [], facts: [], creators: [], profiles: [], comments: [] }

const { brand, citing, portuguese, english } = INSTAGRAM_DEMO_CODES

const BRAND_USE_COUNT = { id: 'marca', group: [brand], total: [brand, citing] }

const ANSWERS = {
  '3.1': {
    state: 'answered',
    answers: [{ market: 'both', text: 'A conta da marca publicou 1 de 2 vídeos sobre ela na amostra de exemplo' }],
    shortAnswer: 'A tl;dv mostra o produto pronto e deixa o convite para o fim',
    certainty: { level: 'low', reason: 'Só dois vídeos de exemplo falam da marca' },
    sources: { ...NO_SOURCES, posts: [brand, citing], facts: [PRICE_FACT_ID], profiles: [INSTAGRAM_DEMO_BRAND_HANDLE] },
    counts: [BRAND_USE_COUNT],
    patterns: [{ title: 'Produto primeiro', detail: null, postCodes: [brand], countId: 'marca' }],
    visuals: [
      {
        kind: 'table',
        title: 'Contas que falam da marca',
        note: null,
        columns: [{ label: 'Conta', width: null }],
        rows: [{ id: 'criadora', cells: ['Criadora de exemplo'], source: { creator: INSTAGRAM_DEMO_CREATORS.complete } }],
      },
      {
        kind: 'quotes',
        title: 'O que foi dito',
        note: null,
        quotes: [
          { id: 'preco', source: { fact: PRICE_FACT_ID }, text: null, translation: null, context: 'Página de preço' },
          { id: 'video', source: { post: citing }, text: null, translation: null, context: 'Vídeo' },
        ],
      },
      { kind: 'videos', title: 'Vídeos da marca', note: null, postCodes: [brand] },
    ],
    unanswered: [{ item: 'Quanto a conta investe em anúncio', reason: 'Nenhuma página lida informa', step: null }],
  },
  '3.2': {
    state: 'unanswered',
    answers: [],
    shortAnswer: null,
    certainty: null,
    sources: NO_SOURCES,
    counts: [],
    patterns: [],
    visuals: [],
    unanswered: [{ item: 'Se o resultado se repete', reason: 'A aba de vídeos da marca não foi lida', step: 1 }],
  },
  '5.1': {
    state: 'partial',
    answers: [{ market: 'both', text: 'Ata e transcrição aparecem em 3 de 4 vídeos de exemplo' }],
    shortAnswer: 'Ata pronta e transcrição são os assuntos que mais voltam',
    certainty: { level: 'medium', reason: 'Três contas diferentes falam do assunto' },
    sources: { ...NO_SOURCES, posts: [citing, portuguese, english], facts: [STUDY_FACT_ID] },
    counts: [{ id: 'assuntos', group: [citing, portuguese, english], total: [brand, citing, portuguese, english] }],
    patterns: [],
    visuals: [
      {
        kind: 'bars',
        title: 'Vídeos por assunto',
        note: null,
        sample: '4 vídeos de exemplo',
        bars: [
          { label: 'Transcrição', value: 2, display: '2', note: null },
          { label: 'Ata', value: 1, display: '1', note: null },
        ],
      },
      {
        kind: 'comparison',
        title: 'Brasil e fora',
        note: null,
        sides: [
          { label: 'Brasil', entries: [{ tag: null, title: 'Ata pronta', detail: 'Mostra o documento no fim' }] },
          { label: 'Fora', entries: [{ tag: null, title: 'Transcrição', detail: 'Mostra a tela ao vivo' }] },
        ],
      },
    ],
    unanswered: [],
  },
}

const SUMMARY = {
  title: 'Mostrar a ata pronta é o caminho mais visto no exemplo',
  paragraph: 'Os vídeos de exemplo abrem pelo problema e terminam com o documento na tela',
  questionIds: ['3.1', '5.1'],
  findings: [
    {
      title: 'Ata e transcrição dominam',
      detail: 'Vistos em 3 de 4 vídeos',
      postCodes: [citing, portuguese, english],
      counts: [{ id: 'assuntos', group: [citing, portuguese, english], total: [brand, citing, portuguese, english] }],
    },
  ],
}

export async function saveInstagramDemo(apiUrl: string, projectId: string): Promise<string> {
  const channelPath = `/projects/${projectId}/channels/instagram/collections`
  const competitorId = await findBrandId(apiUrl, projectId)
  const collection = await sendJson<{ id: string }>(apiUrl, 'POST', channelPath, {
    startedAt: STARTED_AT,
    openedBy: 'grok-login-reading',
  })
  const path = `${channelPath}/${collection.id}`
  const put = (part: string, body: object) => sendJson(apiUrl, 'PUT', `${path}/${part}`, body)

  await put('steps/1/sessions/1', makeSession(1, [makeBrandProfile(competitorId), ...makeVideoTabLinks(INSTAGRAM_DEMO_CREATORS.complete)]))
  await put('steps/2/sessions/1', makeSession(2, []))
  for (const post of POSTS) await put(`posts/${post.code}`, makePost(post))
  for (const creator of CREATORS) await put(`creators/${creator.handle}`, makeCreator(creator))
  for (const page of EXTERNAL_PAGES) await put('external-pages', makeExternalPage(page, competitorId))
  await put(`posts/${citing}/comments`, { readAt: `${STARTED_AT}T14:00:00-03:00`, comments: COMMENTS })
  for (const [questionId, answer] of Object.entries(ANSWERS)) await put(`answers/${questionId}`, answer)
  await put('summary', SUMMARY)

  return collection.id
}

async function findBrandId(apiUrl: string, projectId: string): Promise<string> {
  const response = await fetch(`${apiUrl}/projects/${projectId}/competitors`)
  const { competitors } = (await response.json()) as { competitors: { id: string; name: string }[] }
  const competitor = competitors.find(({ name }) => name === INSTAGRAM_DEMO_BRAND)
  if (!competitor) throw new Error(`A demonstração do Instagram precisa do concorrente ${INSTAGRAM_DEMO_BRAND}`)
  return competitor.id
}

function makeBrandProfile(competitorId: string) {
  return {
    type: 'profile',
    handle: INSTAGRAM_DEMO_BRAND_HANDLE,
    competitorId,
    confirmationEvidence: 'O site de exemplo da marca leva a este perfil',
    language: 'en',
    followers: FOLLOWERS_OF_BRAND,
    followersReadAt: STARTED_AT,
    followersSource: INSTAGRAM_DEMO_PAGES.pricing,
    notMeasured: {},
  }
}

function makeExternalPage(page: (typeof EXTERNAL_PAGES)[number], competitorId: string) {
  return {
    ...page,
    readAt: `${STARTED_AT}T15:00:00-03:00`,
    facts: page.facts.map(({ hasBrand, ...fact }) => ({
      ...fact,
      brand: hasBrand ? { competitorId, fields: ['price'] } : null,
    })),
  }
}
