import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'
import { sendJson } from './send-json'

type Language = 'pt' | 'en'

type DemoVideo = {
  views: number
  openingType: string
  firstSentence: string
}

type DemoBrand = {
  name: string
  handle: string
  language: Language
  tone: string
  videoKind: string
  durationSeconds: number
  productMoment: 'none' | 'only-at-end' | 'before-end'
  videos: DemoVideo[]
}

const QUESTION = 'pergunta'
const PROBLEM = 'problema do público'
const NUMBER = 'número ou resultado'
const HOW_TO = 'como fazer ou lista'
const SCENE = 'cena ou piada'

const BRANDS: DemoBrand[] = [
  {
    name: 'Ata Clara',
    handle: 'ataclara.demo',
    language: 'pt',
    tone: 'didactic',
    videoKind: 'demo',
    durationSeconds: 25,
    productMoment: 'before-end',
    videos: [
      { views: 4000, openingType: QUESTION, firstSentence: 'Quem ficou de mandar a ata?' },
      { views: 3500, openingType: QUESTION, firstSentence: 'Você lembra o que ficou combinado ontem?' },
      { views: 3000, openingType: QUESTION, firstSentence: 'Sua reunião termina sem dono para as tarefas?' },
      { views: 1100, openingType: QUESTION, firstSentence: 'Quantas reuniões você teve hoje?' },
      { views: 800, openingType: PROBLEM, firstSentence: 'Anotar e participar ao mesmo tempo não funciona' },
    ],
  },
  {
    name: 'Nota Viva',
    handle: 'notaviva.demo',
    language: 'pt',
    tone: 'humor',
    videoKind: 'skit',
    durationSeconds: 25,
    productMoment: 'before-end',
    videos: [
      { views: 2600, openingType: QUESTION, firstSentence: 'Já saiu de uma reunião sem saber o próximo passo?' },
      { views: 2400, openingType: QUESTION, firstSentence: 'E se a ata chegasse antes do café?' },
      { views: 900, openingType: QUESTION, firstSentence: 'Quem anota na sua equipe?' },
      { views: 900, openingType: PROBLEM, firstSentence: 'A decisão se perdeu no meio da conversa' },
      { views: 700, openingType: PROBLEM, firstSentence: 'Ninguém relê um caderno cheio de rabiscos' },
    ],
  },
  {
    name: 'Meetloop',
    handle: 'meetloop.demo',
    language: 'en',
    tone: 'commercial',
    videoKind: 'demo',
    durationSeconds: 45,
    productMoment: 'only-at-end',
    videos: [
      { views: 2200, openingType: NUMBER, firstSentence: 'We cut our follow-up time to five minutes' },
      { views: 1000, openingType: PROBLEM, firstSentence: 'Your notes never match what was said' },
      { views: 800, openingType: PROBLEM, firstSentence: 'Action items vanish after the call' },
      { views: 600, openingType: HOW_TO, firstSentence: 'How to share a recap before lunch' },
      { views: 500, openingType: HOW_TO, firstSentence: 'Three steps to a cleaner meeting summary' },
    ],
  },
  {
    name: 'Recaply',
    handle: 'recaply.demo',
    language: 'en',
    tone: 'didactic',
    videoKind: 'tutorial',
    durationSeconds: 45,
    productMoment: 'none',
    videos: [
      { views: 900, openingType: PROBLEM, firstSentence: 'Typing while people talk is exhausting' },
      { views: 700, openingType: PROBLEM, firstSentence: 'Half the team missed the decision' },
      { views: 600, openingType: PROBLEM, firstSentence: 'The recording is too long to watch again' },
      { views: 500, openingType: HOW_TO, firstSentence: 'How to name every task owner' },
      { views: 400, openingType: HOW_TO, firstSentence: 'A simple agenda that keeps calls short' },
    ],
  },
]

export const INSTAGRAM_COMPARISONS_DEMO_BRANDS = BRANDS.map(({ name }) => name)
export const INSTAGRAM_COMPARISONS_DEMO_CREATORS = {
  portuguese: 'rita.atas.demo',
  english: 'max.recaps.demo',
}
export const INSTAGRAM_COMPARISONS_DEMO_SUBJECT = 'avisar que a reunião está sendo gravada'
export const INSTAGRAM_COMPARISONS_DEMO_CROWDED_OPENING = PROBLEM
export const INSTAGRAM_COMPARISONS_DEMO_PAGE_URL = 'https://pesquisa.example/reunioes-gravadas'

const STARTED_AT = '2026-03-10'
const TOPIC = 'ai-meeting-notes'
const NORMAL_VIEWS = 1000
const OTHER_TAB_VIDEOS = 10
const NEWEST_BRAND_VIDEO_DAY = 20
const NEWEST_OTHER_TAB_VIDEO_DAY = 10
const CREATOR_VIDEO_DAY = 18
const CREATOR_VIEWS = 5000
const READ_COMMENTS = 20
const TOOL_COMMENTS = 8
const SUBJECT_COMMENTS = 2
const FACT_MENTIONS = 3
const COMMENTS_PER_HUNDRED_VIEWS = { 'before-end': 3, 'only-at-end': 2, none: 1 }

type DemoPost = {
  code: string
  account: string
  accountType: 'brand' | 'creator'
  language: Language
  publishedAt: string
  views: number
  openingType: string
  firstSentence: string
  tone: string
  videoKind: string
  durationSeconds: number
  productMoment: DemoBrand['productMoment']
  narrowSubjects: string[]
}

function makeDate(day: number) {
  return `2026-02-${String(day).padStart(2, '0')}`
}

function makeCode(day: number, sequence: number) {
  return makePostCode(`${makeDate(day)}T12:00:00Z`, sequence)
}

const BRAND_POSTS: DemoPost[] = BRANDS.flatMap((brand, brandIndex) =>
  brand.videos.map((video, index) => ({
    ...video,
    code: makeCode(NEWEST_BRAND_VIDEO_DAY - index, brandIndex),
    account: brand.handle,
    accountType: 'brand' as const,
    language: brand.language,
    publishedAt: makeDate(NEWEST_BRAND_VIDEO_DAY - index),
    tone: brand.tone,
    videoKind: brand.videoKind,
    durationSeconds: brand.durationSeconds,
    productMoment: brand.productMoment,
    narrowSubjects: [],
  })),
)

const CREATOR_POSTS: DemoPost[] = [
  {
    code: makeCode(CREATOR_VIDEO_DAY, BRANDS.length),
    account: INSTAGRAM_COMPARISONS_DEMO_CREATORS.portuguese,
    accountType: 'creator',
    language: 'pt',
    publishedAt: makeDate(CREATOR_VIDEO_DAY),
    views: CREATOR_VIEWS,
    openingType: HOW_TO,
    firstSentence: 'Como avisar a sala antes de gravar',
    tone: 'humor',
    videoKind: 'talking-head',
    durationSeconds: 25,
    productMoment: 'before-end',
    narrowSubjects: [INSTAGRAM_COMPARISONS_DEMO_SUBJECT],
  },
  {
    code: makeCode(CREATOR_VIDEO_DAY, BRANDS.length + 1),
    account: INSTAGRAM_COMPARISONS_DEMO_CREATORS.english,
    accountType: 'creator',
    language: 'en',
    publishedAt: makeDate(CREATOR_VIDEO_DAY),
    views: CREATOR_VIEWS,
    openingType: SCENE,
    firstSentence: 'POV: the meeting could have been a recap',
    tone: 'inspiring',
    videoKind: 'testimonial',
    durationSeconds: 45,
    productMoment: 'none',
    narrowSubjects: [],
  },
]

function makeLink(code: string) {
  return `https://www.instagram.com/reel/${code}/`
}

function makePost(post: DemoPost) {
  return {
    link: makeLink(post.code),
    readAt: `${STARTED_AT}T12:00:00-03:00`,
    account: post.account,
    accountType: post.accountType,
    language: post.language,
    publishedAt: post.publishedAt,
    publishedAtSource: 'post-page',
    format: 'video',
    topics: [
      { topic: TOPIC, confirmed: true, reason: 'O vídeo de exemplo trata do tema', origin: 'hashtag', source: 'atadereuniao' },
    ],
    facts: {
      followers: 8000,
      publicPageViews: post.views,
      likes: post.views / 20,
      comments: (post.views / 100) * COMMENTS_PER_HUNDRED_VIEWS[post.productMoment],
      durationSeconds: post.durationSeconds,
      firstSentence: post.firstSentence,
      caption: 'Legenda do vídeo de exemplo',
      captionHashtags: ['atadereuniao'],
      mentionedBrands: [],
      screenText: 'Texto na tela do exemplo',
      whatHappens: 'A pessoa mostra o resumo pronto',
      ending: 'Convite para testar',
      speechLanguage: post.language,
      speech: [{ startSeconds: 0, endSeconds: 4, text: post.firstSentence }],
      asksForWordComment: false,
    },
    claudeReading: {
      openingType: post.openingType,
      opening: 'Abre com a frase do exemplo',
      structure: 'Abertura, demonstração e convite',
      whyItWorked: 'Mostra o resultado cedo',
      comparedWith: 'Comparado com o normal da conta',
      tone: post.tone,
      usesHumor: post.tone === 'humor',
      videoKind: post.videoKind,
      productMoment: post.productMoment,
      whoAppears: 'one-person',
      speechOrText: 'speech-and-text',
      endingType: 'free-trial',
      narrowSubjects: post.narrowSubjects,
    },
    notMeasured: {},
  }
}

function makeProfile(brand: DemoBrand, competitorId: string) {
  return {
    type: 'profile',
    handle: brand.handle,
    competitorId,
    confirmationEvidence: 'O site de exemplo da marca leva a este perfil',
    language: brand.language,
    followers: 8000,
    followersReadAt: STARTED_AT,
    followersSource: INSTAGRAM_COMPARISONS_DEMO_PAGE_URL,
    notMeasured: {},
  }
}

function makeVideoTabLinks(brand: DemoBrand, brandIndex: number) {
  const brandVideos = BRAND_POSTS.filter(({ account }) => account === brand.handle)
  const otherVideos = Array.from({ length: OTHER_TAB_VIDEOS }, (_, index) => ({
    code: makeCode(NEWEST_OTHER_TAB_VIDEO_DAY - index, brandIndex),
    views: NORMAL_VIEWS,
  }))

  return [...brandVideos, ...otherVideos].map(({ code, views }, index) => ({
    type: 'link',
    origin: 'video-tab',
    source: brand.handle,
    position: index + 1,
    format: 'video',
    link: makeLink(code),
    videoTabViews: views,
    videoTabViewsReason: null,
    openedVideo: null,
  }))
}

function makeSession(records: object[]) {
  return {
    collectionStartedAt: STARTED_AT,
    step: 1,
    session: 1,
    readAt: `${STARTED_AT}T11:00:00-03:00`,
    pages: [{ number: 1, url: 'https://www.instagram.com/explore/tags/atadereuniao/', place: 'instagram' }],
    records,
    notMeasured: [],
    notice: null,
    missing: [],
    recordCount: records.length,
    end: true,
  }
}

function makeSubjectPage() {
  return {
    url: INSTAGRAM_COMPARISONS_DEMO_PAGE_URL,
    kind: 'study',
    publisher: 'Pesquisa de exemplo',
    unavailableReason: null,
    readAt: `${STARTED_AT}T15:00:00-03:00`,
    facts: [
      {
        id: 'demo-aviso-de-gravacao',
        statement: 'Participantes perguntam como avisar que a reunião está sendo gravada',
        excerpt: 'A dúvida sobre o aviso de gravação apareceu três vezes',
        excerptKind: 'paraphrase',
        figure: '3',
        sample: 'amostra de exemplo',
        publishedAt: '01/2026',
        market: 'abroad',
        isSelfDeclared: false,
        questionIds: ['7.1'],
        brand: null,
        subject: INSTAGRAM_COMPARISONS_DEMO_SUBJECT,
        subjectMentions: FACT_MENTIONS,
      },
    ],
  }
}

function makeComments() {
  return Array.from({ length: READ_COMMENTS }, (_, index) => {
    const isAboutSubject = index < SUBJECT_COMMENTS

    return {
      number: index + 1,
      text: isAboutSubject ? 'Como eu aviso que estou gravando?' : `Comentário de exemplo ${index + 1}`,
      kind: isAboutSubject ? 'question' : 'praise',
      subject: isAboutSubject ? INSTAGRAM_COMPARISONS_DEMO_SUBJECT : null,
      toolMentioned: index < TOOL_COMMENTS ? BRANDS[0].name : null,
    }
  })
}

export async function saveInstagramComparisonsDemo(apiUrl: string, projectId: string): Promise<string> {
  const channelPath = `/projects/${projectId}/channels/instagram/collections`
  const competitorIds = await findCompetitorIds(apiUrl, projectId)
  const collection = await sendJson<{ id: string }>(apiUrl, 'POST', channelPath, {
    startedAt: STARTED_AT,
    openedBy: 'grok-login-reading',
  })
  const path = `${channelPath}/${collection.id}`
  const put = (part: string, body: object) => sendJson(apiUrl, 'PUT', `${path}/${part}`, body)
  const records = BRANDS.flatMap((brand, index) => [
    makeProfile(brand, competitorIds[index]),
    ...makeVideoTabLinks(brand, index),
  ])

  await put('steps/1/sessions/1', makeSession(records))
  for (const post of [...BRAND_POSTS, ...CREATOR_POSTS]) await put(`posts/${post.code}`, makePost(post))
  await put('external-pages', makeSubjectPage())
  await put(`posts/${BRAND_POSTS[0].code}/comments`, {
    readAt: `${STARTED_AT}T14:00:00-03:00`,
    comments: makeComments(),
  })

  return collection.id
}

async function findCompetitorIds(apiUrl: string, projectId: string): Promise<string[]> {
  const response = await fetch(`${apiUrl}/projects/${projectId}/competitors`)
  const { competitors } = (await response.json()) as { competitors: { id: string; name: string }[] }

  return INSTAGRAM_COMPARISONS_DEMO_BRANDS.map((name) => {
    const competitor = competitors.find((candidate) => candidate.name === name)
    if (!competitor) throw new Error(`A demonstração das comparações precisa do concorrente ${name}`)
    return competitor.id
  })
}
