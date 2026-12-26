import {
  X_COLLECTED_AT,
  XPeriod,
  buildXCompetitor,
  buildXPost,
  buildXPostUrl,
} from '@infra/http/__tests__/utils/x-payloads'

export const CREATOR_HANDLE = 'ana_ai'
export const CREATOR_VIDEO_URL = buildXPostUrl(CREATOR_HANDLE, '900')
export const CLOSED_CREATOR_VIDEO_URL = buildXPostUrl(CREATOR_HANDLE, '901')
export const REQUEST_URL = buildXPostUrl('bruno', '950')
export const MENTION_URL = buildXPostUrl('carla', '700')
export const REPRESENTATIVE_POST_URL = buildXPostUrl('raphael', '800')
export const VIDEO_POST_URL = buildXPostUrl('tldview', '104')
export const MEDIAN_KEY = 'competitor/tl%3Bdv/medianInteractions'

const THIRD_PARTY_POST_PATTERN = /https:\/\/x\.com\/(carla|bruno|dani|spam)\/status\//g

export function toStoredXDocument<Document>(document: Document): Document {
  return JSON.parse(
    JSON.stringify(document).replace(THIRD_PARTY_POST_PATTERN, 'https://x.com/i/status/'),
  )
}

const metrics = { views: 1000, likes: 20, replies: 3, reposts: 2, bookmarks: 1 }

const watchedVideo = {
  watched: 'full',
  firstScene: 'Tela da reunião sendo gravada',
  firstLine: 'Stop taking notes',
  beats: [
    { second: 0, shows: 'Problema' },
    { second: 12, shows: 'Resumo pronto' },
  ],
  productAppears: true,
  productAtSecond: 4,
  captions: true,
  person: false,
  finalCta: 'Teste grátis',
}

function buildLimits(postsSeen: number) {
  return { postsSeen, notes: null, missing: [] }
}

export function buildXSignal(input: {
  id: string
  origin: string
  sourceUrl: string
  brandReplied?: boolean | null
}) {
  const { id, origin, sourceUrl, brandReplied = null } = input

  return {
    id,
    origin,
    kind: 'question',
    topic: 'Idioma',
    quote: 'Does it work in Portuguese?',
    quotePt: 'Funciona em português?',
    language: 'en',
    date: '2026-12-10',
    sourceUrl,
    brandReplied,
    itemUrl: null,
  }
}

export function buildXFilledCompetitor(period: XPeriod) {
  const videoPost = {
    ...buildXPost({ handle: 'tldview', postId: '104', publishedOn: '2026-12-20', likes: 80 }),
    format: 'video',
    videoDurationSeconds: 45,
    links: [
      { url: 'https://tldv.io', destination: 'home', placement: 'post', offer: null },
      {
        url: 'https://tldv.io/guide',
        destination: 'guide',
        placement: 'first_reply',
        offer: 'Guia grátis',
      },
    ],
    opened: true,
    repliesRead: 6,
    imageText: 'Notes in seconds',
    structure: 'Problema, demo, chamada',
    promise: 'Nunca mais anotar',
    whyItWorked: 'Mostra o resultado cedo',
    video: watchedVideo,
  }
  const textPost = buildXPost({
    handle: 'tldview',
    postId: '101',
    publishedOn: '2026-10-06',
    likes: 40,
  })
  const competitor = buildXCompetitor({ period, handle: 'tldview', posts: [textPost] })

  return {
    ...competitor,
    posts: [textPost, videoPost],
    limits: { ...competitor.limits, postsSeen: 2 },
    signals: [
      buildXSignal({ id: 's1', origin: 'reply', sourceUrl: VIDEO_POST_URL, brandReplied: true }),
      buildXSignal({ id: 's2', origin: 'mention', sourceUrl: MENTION_URL }),
    ],
    mentions: [
      {
        url: MENTION_URL,
        publishedAt: '2026-11-02',
        text: 'Switched from Otter to tl;dv',
        textPt: 'Troquei o Otter pelo tl;dv',
        language: 'en',
        stance: 'comparison',
        rivals: ['Otter.ai'],
        metrics,
        metricsApproximate: false,
        speaker: { interest: 'none_declared', relation: 'customer', evidence: null },
        switch: null,
        brandResponse: {
          status: 'none_public',
          by: null,
          date: null,
          url: null,
          text: null,
          textPt: null,
        },
        eventId: null,
      },
    ],
    representatives: [
      {
        handle: 'raphael',
        name: 'Raphael',
        url: 'https://x.com/raphael',
        role: 'Founder',
        followers: 3000,
        followersApproximate: true,
        mainTopic: 'Produto',
        evidenceType: 'company_post',
        evidence: 'A empresa o apresenta como fundador',
        evidenceUrl: buildXPostUrl('tldview', '105'),
        foundVia: 'read_posts',
        roleType: 'founder',
        reading: {
          start: period.start,
          end: period.end,
          originalsRead: 1,
          reachedLimit: false,
          isContinuous: true,
        },
        posts: [
          {
            url: REPRESENTATIVE_POST_URL,
            publishedAt: '2026-11-20',
            text: 'How we build tl;dv',
            textTruncated: false,
            format: 'text',
            metrics,
            metricsApproximate: false,
            source: 'recent',
            about: 'product',
            textPt: 'Como construímos o tl;dv',
            theme: null,
            opening: 'other',
            language: 'en',
            isThread: false,
            video: null,
            opened: false,
            repliesRead: 0,
            whyItWorked: null,
          },
        ],
      },
    ],
  }
}

function buildXCreatorSearches() {
  return Array.from({ length: 16 }, (_, index) => ({
    query: `term ${Math.floor(index / 2) + 1} filter:videos`,
    half: (index % 2) + 1,
    status: 'done',
    resultsRead: 10,
    valid: 1,
  }))
}

export function buildXCreators() {
  const openedVideo = {
    url: CREATOR_VIDEO_URL,
    publishedAt: '2026-08-12',
    text: 'Three tools for meeting notes',
    textPt: 'Três ferramentas para atas',
    textTruncated: false,
    metrics,
    metricsApproximate: false,
    durationSeconds: 60,
    tools: ['tl;dv', 'Otter.ai'],
    approach: 'tool_list',
    disclosure: 'declared',
    disclosureEvidence: '#ad no texto',
    hasAffiliateLink: true,
    opened: true,
    repliesRead: 4,
    video: watchedVideo,
  }

  return {
    collectedAt: X_COLLECTED_AT,
    status: 'complete',
    searches: buildXCreatorSearches(),
    creators: [
      {
        handle: CREATOR_HANDLE,
        profileUrl: `https://x.com/${CREATOR_HANDLE}`,
        name: 'Ana',
        bio: 'AI tools',
        followers: 12000,
        followersApproximate: true,
        language: 'en',
        type: 'ai_curator',
        typeReason: 'Publica listas de ferramentas',
        angle: 'Listas curtas',
        videos: [
          openedVideo,
          {
            ...openedVideo,
            url: CLOSED_CREATOR_VIDEO_URL,
            disclosure: 'not_declared',
            disclosureEvidence: null,
            hasAffiliateLink: null,
            opened: false,
            repliesRead: 0,
            video: null,
          },
        ],
      },
    ],
    signals: [
      buildXSignal({ id: 'c1', origin: 'creator_video', sourceUrl: CREATOR_VIDEO_URL }),
    ],
    summary: [
      { claim: 'Listas dominam', evidenceUrls: [CREATOR_VIDEO_URL], useForUs: 'Entrar em listas' },
    ],
    approachNotes: [{ approach: 'tool_list', howItIsMade: 'Um corte por ferramenta' }],
    outOfFilter: [
      {
        url: buildXPostUrl('spam', '999'),
        publishedAt: '2026-05-01',
        text: 'Giveaway',
        reason: 'Sorteio',
        metrics,
        metricsApproximate: false,
      },
    ],
    limits: buildLimits(3),
  }
}

export function buildXCategory() {
  const searches = [
    { kind: 'problem', language: 'pt' },
    { kind: 'problem', language: 'pt' },
    { kind: 'problem', language: 'en' },
    { kind: 'problem', language: 'en' },
    { kind: 'problem', language: 'pt' },
    { kind: 'problem', language: 'en' },
    { kind: 'recent_request', language: 'pt' },
    { kind: 'recent_request', language: 'en' },
  ].map((search, index) => ({
    ...search,
    query: `category term ${index + 1}`,
    status: 'done',
    resultsRead: 20,
    valid: 4,
  }))

  return {
    collectedAt: X_COLLECTED_AT,
    status: 'complete',
    searches,
    signals: [
      buildXSignal({ id: 'g1', origin: 'category', sourceUrl: buildXPostUrl('dani', '960') }),
    ],
    posts: [
      {
        url: buildXPostUrl('dani', '960'),
        publishedAt: '2026-08-12',
        text: 'I lose half of the meeting taking notes',
        textPt: 'Perco metade da reunião anotando',
        textTruncated: false,
        language: 'en',
        theme: 'Anotação manual',
        opening: 'situation',
        format: 'text',
        metrics,
        metricsApproximate: false,
      },
    ],
    terms: [{ term: 'taking notes', language: 'en', quoteUrls: [buildXPostUrl('dani', '960')] }],
    requests: [
      {
        url: REQUEST_URL,
        publishedAt: '2026-12-10',
        text: 'Any good meeting recorder?',
        textPt: 'Alguém indica um gravador de reunião?',
        language: 'en',
        need: 'Gravar reuniões em dois idiomas',
        metrics,
        metricsApproximate: false,
      },
    ],
    limits: buildLimits(2),
  }
}

export function buildXSynthesis() {
  const evidence = [
    { kind: 'post', url: VIDEO_POST_URL },
    { kind: 'post', url: REPRESENTATIVE_POST_URL },
    { kind: 'video', url: CREATOR_VIDEO_URL },
    { kind: 'mention', url: MENTION_URL },
    { kind: 'signal', source: 'competitor', competitor: 'tl;dv', id: 's1' },
    { kind: 'indicator', key: MEDIAN_KEY },
  ]
  const documentSignals = [
    { kind: 'signal', source: 'creators', id: 'c1' },
    { kind: 'signal', source: 'category', id: 'g1' },
  ]

  return {
    writtenAt: X_COLLECTED_AT,
    conclusions: [
      {
        title: 'Vídeo curto vence',
        support: 'Os vídeos têm mais interações',
        forUs: 'Gravar demos curtas',
        limit: 'Amostra pequena',
        evidence,
      },
    ],
    promiseGap: 'Ninguém promete português',
    gaps: [
      { title: 'Português', why: 'Há perguntas', strength: 'strong', evidence: documentSignals },
    ],
    agenda: [
      {
        title: 'Demo em português',
        format: 'video',
        durationSeconds: 45,
        opening: 'demo',
        successSignal: 'Respostas com pergunta',
        evidence: documentSignals,
      },
    ],
    scripts: [
      {
        agendaIndex: 0,
        scenes: [0, 1, 2].map((index) => ({
          startSecond: index * 10,
          endSecond: (index + 1) * 10,
          image: 'Tela do produto',
          line: 'Fala da cena',
        })),
        measure: 'Interações em 7 dias',
        toCheck: ['Suporte a português'],
      },
    ],
    avoid: [{ title: 'Sorteio', reason: 'Atrai quem não compra', evidence: documentSignals }],
    creatorsToContact: [
      { handle: CREATOR_HANDLE, reason: 'Fala do tema', approach: 'Responder', caution: null },
    ],
    conversations: [
      { url: REQUEST_URL, reason: 'Pede indicação', draftReply: 'Posso ajudar', caution: null },
      { url: MENTION_URL, reason: 'Compara', draftReply: 'Obrigado', caution: 'Não vender' },
    ],
  }
}
