import {
  TiktokCallToAction,
  TiktokCertainty,
  TiktokChapterId,
  TiktokEvidenceMarket,
  TiktokGapMissing,
  TiktokMarket,
  TiktokMediaFormat,
  TiktokQueryStatus,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTestOrigin,
  TiktokTone,
  TiktokVideoGroup,
  TiktokVideoType,
  TiktokYesNo,
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  TiktokPageSource,
  TiktokPostKind,
  type TiktokAd,
  type TiktokInsideVideo,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokProfile,
  type TiktokSavedPage,
  type TiktokVideoSearch,
  type TiktokAnnotationEvidence,
  type TiktokCompetitorAd,
  type TiktokContentSheet,
  type TiktokCreator,
  type TiktokDescribedVideo,
  type TiktokRealCreator,
  type TiktokRoundData,
  type TiktokStudy,
  type TiktokWebEvidence,
} from '@/api/models/tiktok-round-data'

const QUERY_TOTAL = 33
const SECOND_SCRIPT_QUERY_TOTAL = 51
const PAGE_VIDEO_ID = '7720299344687205655'
const PAGE_BRAND = 'tl;dv'
const PAGE_ACCOUNT = 'tldv.io'
const PAGE_READ_AT = '2026-12-24T00:10:00-03:00'

let sequence = 0

function nextId(prefix: string): string {
  sequence += 1
  return `${prefix}-${sequence}`
}

export function makeTiktokWebEvidence(overrides: Partial<TiktokWebEvidence> = {}): TiktokWebEvidence {
  const id = nextId('page')

  return {
    origin: 'web',
    kind: TiktokStatementKind.FACT,
    statement: `statement of ${id}`,
    translation: null,
    sourceName: `source of ${id}`,
    url: `https://example.com/${id}`,
    publishedAt: null,
    readAt: '2026-12-24',
    market: TiktokEvidenceMarket.BRAZIL,
    warnings: [],
    ...overrides,
  }
}

export function makeTiktokAnnotationEvidence(
  overrides: Partial<TiktokAnnotationEvidence> = {},
): TiktokAnnotationEvidence {
  return {
    origin: 'annotation',
    kind: TiktokStatementKind.FACT,
    tool: 'Creative Center',
    queryNumber: 1,
    collectedAt: '2026-12-20',
    url: null,
    example: false,
    ...overrides,
  }
}

export function makeTiktokContentSheet(overrides: Partial<TiktokContentSheet> = {}): TiktokContentSheet {
  const id = nextId('sheet')

  return {
    onScreenText: `on screen text of ${id}`,
    about: `about of ${id}`,
    theme: { kind: TiktokStatementKind.HYPOTHESIS, text: 'meeting notes' },
    pain: { kind: TiktokStatementKind.HYPOTHESIS, text: 'forgetting what was agreed' },
    promise: { kind: TiktokStatementKind.HYPOTHESIS, text: 'automatic summary' },
    mediaFormat: TiktokMediaFormat.VIDEO,
    videoType: TiktokVideoType.DEMONSTRATION,
    tone: TiktokTone.INFORMAL,
    humor: TiktokYesNo.NO,
    speaker: TiktokSpeaker.CREATOR,
    productEarly: TiktokYesNo.YES,
    ...overrides,
  }
}

export function makeTiktokAd(overrides: Partial<TiktokAd> = {}): TiktokAd {
  const id = nextId('ad')

  return {
    id,
    market: TiktokMarket.BRAZIL,
    advertiser: `advertiser of ${id}`,
    opening: `opening of ${id}`,
    callToAction: TiktokCallToAction.FREE_TRIAL,
    likes: '1,2 mil',
    clickRank: { missing: 'the tool did not show it' },
    sheet: makeTiktokContentSheet(),
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

export function makeTiktokCompetitorAd(overrides: Partial<TiktokCompetitorAd> = {}): TiktokCompetitorAd {
  const id = nextId('competitor-ad')

  return {
    id,
    advertiser: `advertiser of ${id}`,
    opening: `opening of ${id}`,
    callToAction: TiktokCallToAction.LEARN_MORE,
    sheet: makeTiktokContentSheet(),
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

export function makeTiktokCreator(overrides: Partial<TiktokCreator> = {}): TiktokCreator {
  const id = nextId('creator')

  return {
    handle: `@${id}`,
    market: TiktokMarket.BRAZIL,
    country: 'Brasil',
    followers: '12 mil',
    views: '3 mil',
    type: 'professor',
    sponsored: { missing: 'the profile does not say' },
    reason: `reason of ${id}`,
    video: {
      id: `video-of-${id}`,
      opening: `opening of ${id}`,
      callToAction: TiktokCallToAction.FOLLOW,
      views: '5 mil',
      sheet: makeTiktokContentSheet(),
      evidence: makeTiktokAnnotationEvidence(),
    },
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

export function makeTiktokRealCreator(overrides: Partial<TiktokRealCreator> = {}): TiktokRealCreator {
  const id = nextId('real-creator')

  return {
    handle: `@${id}`,
    market: TiktokMarket.BRAZIL,
    niche: null,
    size: '80 mil',
    sizeDate: '2026-12-20',
    brands: null,
    missing: [],
    confirmed: true,
    evidence: makeTiktokWebEvidence(),
    ...overrides,
  }
}

export function makeTiktokDescribedVideo(overrides: Partial<TiktokDescribedVideo> = {}): TiktokDescribedVideo {
  const id = nextId('described-video')

  return {
    id,
    account: `@${id}`,
    brand: null,
    market: TiktokEvidenceMarket.BRAZIL,
    group: TiktokVideoGroup.WORK,
    opening: `opening of ${id}`,
    openingKind: null,
    scene: null,
    format: 'screen recording',
    whoAppears: null,
    duration: null,
    numbers: null,
    declaredBy: null,
    paid: null,
    banned: null,
    evidence: makeTiktokWebEvidence(),
    ...overrides,
  }
}

export function makeTiktokStudy(overrides: Partial<TiktokStudy> = {}): TiktokStudy {
  const id = nextId('study')

  return {
    measured: `measured of ${id}`,
    numbers: `numbers of ${id}`,
    sample: `sample of ${id}`,
    country: 'Estados Unidos',
    period: '2026',
    sourceName: `source of ${id}`,
    url: `https://example.com/${id}`,
    sellsRelated: 'não',
    readAt: '2026-12-24',
    reused: false,
    offline: false,
    ...overrides,
  }
}

export function makeVideoId(date: string, sequence = 1): string {
  return ((BigInt(Date.parse(date) / 1000) << 32n) + BigInt(sequence)).toString()
}

export function makeTiktokSavedPage(overrides: Partial<TiktokSavedPage> = {}): TiktokSavedPage {
  return {
    item: 1,
    source: TiktokPageSource.FILE,
    fileName: 'tiktok-page.html',
    readAt: PAGE_READ_AT,
    ...overrides,
  }
}

export function makeTiktokProfile(overrides: Partial<TiktokProfile> = {}): TiktokProfile {
  return {
    item: 1,
    owner: { brand: PAGE_BRAND },
    account: PAGE_ACCOUNT,
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://tldv.io',
    followers: '12,3 mil',
    ...overrides,
  }
}

export function makeTiktokPost(overrides: Partial<TiktokPost> = {}): TiktokPost {
  const post = {
    videoId: PAGE_VIDEO_ID,
    account: PAGE_ACCOUNT,
    kind: TiktokPostKind.VIDEO,
    seenIn: [1, 7],
    views: '1,2 mil',
    viewsItem: 7,
    caption: 'Sua ata pronta em um minuto',
    hashtags: ['reuniao'],
    pinned: false,
    theme: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Produtividade' },
    format: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Demonstração' },
    hook: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Pergunta direta' },
    language: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Português' },
    brandMentions: [
      { brand: PAGE_BRAND, about: TiktokBrandMentionAnswer.YES, reason: 'Cita a marca' },
    ],
    ...overrides,
  }

  return {
    ...post,
    url: overrides.url ?? `https://www.tiktok.com/@${post.account}/${post.kind}/${post.videoId}`,
  }
}

export function makeTiktokVideoSearch(
  overrides: Partial<TiktokVideoSearch> = {},
): TiktokVideoSearch {
  return {
    item: 7,
    term: PAGE_BRAND,
    brand: PAGE_BRAND,
    videoIds: [PAGE_VIDEO_ID],
    ...overrides,
  }
}

export function makeTiktokInsideVideo(
  overrides: Partial<TiktokInsideVideo> = {},
): TiktokInsideVideo {
  return {
    item: 25,
    videoId: PAGE_VIDEO_ID,
    country: 'BR',
    paidLabelSeen: false,
    sheet: makeTiktokContentSheet(),
    opening: 'Ainda anotando à mão?',
    callToAction: TiktokCallToAction.FREE_TRIAL,
    likes: '120',
    saves: '15',
    comments: '8',
    commentQuestions: ['Funciona em português?'],
    ...overrides,
  }
}

export function makeTiktokPages(overrides: Partial<TiktokPagesStudy> = {}): TiktokPagesStudy {
  return {
    pages: [1, 7, 25].map((item) => makeTiktokSavedPage({ item })),
    profiles: [makeTiktokProfile()],
    posts: [makeTiktokPost()],
    searches: [makeTiktokVideoSearch()],
    insideVideos: [makeTiktokInsideVideo()],
    ...overrides,
  }
}

export function makeTiktokRoundData(overrides: Partial<TiktokRoundData> = {}): TiktokRoundData {
  const conclusionId = nextId('conclusion')
  const crossReadingId = nextId('cross-reading')
  const formatTitle = 'screen demonstration'
  const firstSource = makeTiktokWebEvidence()
  const secondSource = makeTiktokWebEvidence()
  const study = makeTiktokStudy()
  const ad = makeTiktokAd()
  const video = makeTiktokDescribedVideo()
  const claim = () => ({ text: nextId('claim'), evidences: [firstSource] })

  return {
    collectedAt: '2026-12-24',
    queries: Array.from(
      { length: overrides.scriptVersion === 2 ? SECOND_SCRIPT_QUERY_TOTAL : QUERY_TOTAL },
      (_, offset) => ({
        number: offset + 1,
        status: TiktokQueryStatus.DONE,
        reason: null,
      }),
    ),
    notCollected: [],
    web: {
      pages: [firstSource.url, secondSource.url, study.url, video.evidence.url].map((url) => ({
        url,
        competitor: null,
        opened: true,
      })),
      searches: [{ text: 'meeting notes app', competitor: null }],
      notSearched: [],
    },
    summary: {
      opening: null,
      conclusions: [
        {
          id: conclusionId,
          text: `text of ${conclusionId}`,
          markets: [TiktokMarket.BRAZIL],
          certainty: TiktokCertainty.MEDIUM,
          evidences: [
            { ...firstSource, chapterId: TiktokChapterId.MARKET },
            { ...secondSource, chapterId: TiktokChapterId.CUSTOMERS },
          ],
        },
      ],
      explanation: 'why the conclusions hold',
    },
    market: { opening: null, usage: [], sizes: [], alternatives: [], rules: [] },
    customers: { opening: null, points: [], vocabulary: [], blockers: [firstSource] },
    competitors: {
      opening: null,
      sheets: [],
      onTikTok: [],
      ads: [makeTiktokCompetitorAd()],
      promises: [],
      brazil: [],
      criticisms: [],
    },
    channel: { opening: null, reach: [], trending: [], cases: [], measures: [] },
    content: {
      opening: null,
      describedVideos: [video],
      themes: { brazil: { missing: 'the search tool did not open' }, abroad: [] },
      ads: [ad],
      hashtags: { brazil: [], abroad: [] },
      studies: [study],
      studyWarnings: [],
      readings: {
        brazil: { suggests: 'suggests in Brazil', cannotConclude: 'cannot conclude in Brazil' },
        abroad: { suggests: 'suggests abroad', cannotConclude: 'cannot conclude abroad' },
      },
    },
    creators: {
      opening: null,
      fromTool: [makeTiktokCreator()],
      real: [],
      cited: [],
      webMentions: [],
      payments: [],
      searchedWords: ['meetings'],
      foundInBrazil: 0,
    },
    opportunities: {
      opening: null,
      crossReading: [
        {
          id: crossReadingId,
          pain: 'forgetting what was agreed',
          market: TiktokMarket.BRAZIL,
          customers: claim(),
          promisedBy: claim(),
          criticized: claim(),
          contentTheme: null,
          suggests: 'record the next step',
          doesNotProve: 'that people would pay',
        },
      ],
      gaps: [
        {
          id: nextId('gap'),
          crossReadingId,
          title: 'nobody promises the next step',
          pain: 'forgetting what was agreed',
          missing: TiktokGapMissing.PROMISE,
          searchedIn: 'competitor pages',
          wouldConfirm: 'a test video',
          whoCanCheck: 'the marketing team',
        },
      ],
      formats: [
        {
          title: formatTitle,
          reason: 'seen most often',
          proof: 'three ads',
          conclusionId,
          evidence: makeTiktokAnnotationEvidence(),
        },
      ],
      creatorsToContact: [
        {
          title: '@teacher',
          reason: 'talks about meetings',
          proof: 'one video',
          conclusionId,
          evidence: makeTiktokAnnotationEvidence(),
        },
      ],
      tests: [
        {
          title: 'show the summary first',
          formatTitle,
          format: 'vertical screen recording',
          theme: 'meeting notes',
          tone: TiktokTone.INFORMAL,
          openingExample: 'You left the meeting. What now?',
          inspiredByIds: [ad.id],
          publications: 3,
          metric: 'saves',
          unknown: 'whether it works in Brazil',
          from: { type: TiktokTestOrigin.PAIN, id: crossReadingId },
          accountHistory: null,
          evidence: makeTiktokAnnotationEvidence(),
        },
      ],
    },
    ...(overrides.scriptVersion === 2 ? { tiktokPages: makeTiktokPages() } : {}),
    ...overrides,
  }
}
