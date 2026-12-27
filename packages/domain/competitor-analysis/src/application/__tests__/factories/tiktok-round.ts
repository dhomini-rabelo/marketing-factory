import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import { TiktokRound, TiktokRoundProps } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'
import {
  TiktokAd,
  TiktokAnnotationEvidence,
  TiktokCallToAction,
  TiktokCertainty,
  TiktokChapterId,
  TiktokCompetitorAd,
  TiktokContentSheet,
  TiktokCreator,
  TiktokDescribedVideo,
  TiktokEvidenceMarket,
  TiktokGapMissing,
  TiktokMarket,
  TiktokMediaFormat,
  TiktokQuery,
  TiktokQueryStatus,
  TiktokRealCreator,
  TiktokRoundData,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokStudy,
  TiktokTestOrigin,
  TiktokTone,
  TiktokVideoGroup,
  TiktokVideoType,
  TiktokWebEvidence,
  TiktokYesNo,
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  TiktokPageSource,
  TiktokPostKind,
  TiktokInsideVideo,
  TiktokPagesStudy,
  TiktokPost,
  TiktokProfile,
  TiktokSavedPage,
  TiktokVideoSearch,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'

const QUERY_TOTAL = 33
const PAGE_VIDEO_ID = '7720299344687205655'
const PAGE_BRAND = 'tl;dv'
const PAGE_ACCOUNT = 'tldv.io'
const PAGE_READ_AT = '2026-12-24T00:10:00-03:00'

export function makeTiktokQueries(total: number = QUERY_TOTAL): TiktokQuery[] {
  return Array.from({ length: total }, (_, offset) => ({
    number: offset + 1,
    status: TiktokQueryStatus.DONE,
    reason: null,
  }))
}

export function makeTiktokUrl(): string {
  return `https://example.com/${some.string()}`
}

export function makeTiktokWebEvidence(
  overrides: Partial<TiktokWebEvidence> = {},
): TiktokWebEvidence {
  return {
    origin: 'web',
    kind: some.valueBetween(...Object.values(TiktokStatementKind)),
    statement: some.string(),
    translation: null,
    sourceName: some.name(),
    url: makeTiktokUrl(),
    publishedAt: null,
    readAt: '2026-12-24',
    market: some.valueBetween(...Object.values(TiktokEvidenceMarket)),
    warnings: [],
    ...overrides,
  }
}

export function makeTiktokAnnotationEvidence(
  overrides: Partial<TiktokAnnotationEvidence> = {},
): TiktokAnnotationEvidence {
  return {
    origin: 'annotation',
    kind: some.valueBetween(...Object.values(TiktokStatementKind)),
    tool: some.name(),
    queryNumber: 1,
    collectedAt: '2026-12-20',
    url: null,
    example: false,
    ...overrides,
  }
}

export function makeTiktokContentSheet(): TiktokContentSheet {
  return {
    onScreenText: some.string(),
    about: some.string(),
    theme: { kind: TiktokStatementKind.HYPOTHESIS, text: some.string() },
    pain: { kind: TiktokStatementKind.HYPOTHESIS, text: some.string() },
    promise: { kind: TiktokStatementKind.HYPOTHESIS, text: some.string() },
    mediaFormat: some.valueBetween(...Object.values(TiktokMediaFormat)),
    videoType: some.valueBetween(...Object.values(TiktokVideoType)),
    tone: some.valueBetween(...Object.values(TiktokTone)),
    humor: some.valueBetween(...Object.values(TiktokYesNo)),
    speaker: some.valueBetween(...Object.values(TiktokSpeaker)),
    productEarly: some.valueBetween(...Object.values(TiktokYesNo)),
  }
}

export function makeTiktokAd(overrides: Partial<TiktokAd> = {}): TiktokAd {
  return {
    id: some.string(),
    market: some.valueBetween(...Object.values(TiktokMarket)),
    advertiser: some.name(),
    opening: some.string(),
    callToAction: some.valueBetween(...Object.values(TiktokCallToAction)),
    likes: some.string(),
    clickRank: { missing: some.string() },
    sheet: makeTiktokContentSheet(),
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

export function makeTiktokCompetitorAd(
  overrides: Partial<TiktokCompetitorAd> = {},
): TiktokCompetitorAd {
  return {
    id: some.string(),
    advertiser: some.name(),
    opening: some.string(),
    callToAction: some.valueBetween(...Object.values(TiktokCallToAction)),
    sheet: makeTiktokContentSheet(),
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

export function makeTiktokCreator(overrides: Partial<TiktokCreator> = {}): TiktokCreator {
  return {
    handle: some.name(),
    market: some.valueBetween(...Object.values(TiktokMarket)),
    country: some.string(),
    followers: some.string(),
    views: some.string(),
    type: some.string(),
    sponsored: some.string(),
    reason: some.string(),
    video: {
      id: some.string(),
      opening: some.string(),
      callToAction: some.valueBetween(...Object.values(TiktokCallToAction)),
      views: some.string(),
      sheet: makeTiktokContentSheet(),
      evidence: makeTiktokAnnotationEvidence(),
    },
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

export function makeTiktokRealCreator(
  overrides: Partial<TiktokRealCreator> = {},
): TiktokRealCreator {
  return {
    handle: some.name(),
    market: some.valueBetween(...Object.values(TiktokMarket)),
    niche: null,
    size: some.string(),
    sizeDate: '2026-12-20',
    brands: null,
    missing: [],
    confirmed: true,
    evidence: makeTiktokWebEvidence(),
    ...overrides,
  }
}

export function makeTiktokDescribedVideo(
  overrides: Partial<TiktokDescribedVideo> = {},
): TiktokDescribedVideo {
  return {
    id: some.string(),
    account: some.name(),
    brand: null,
    market: some.valueBetween(...Object.values(TiktokEvidenceMarket)),
    group: some.valueBetween(
      TiktokVideoGroup.WORK,
      TiktokVideoGroup.AI_TOOLS,
      TiktokVideoGroup.STUDY,
    ),
    opening: some.string(),
    openingKind: null,
    scene: null,
    format: some.string(),
    whoAppears: null,
    duration: null,
    numbers: null,
    declaredBy: null,
    paid: null,
    banned: null,
    evidence: makeTiktokWebEvidence({ warnings: [] }),
    ...overrides,
  }
}

export function makeTiktokStudy(overrides: Partial<TiktokStudy> = {}): TiktokStudy {
  return {
    measured: some.string(),
    numbers: some.string(),
    sample: some.string(),
    country: some.string(),
    period: some.string(),
    sourceName: some.name(),
    url: makeTiktokUrl(),
    sellsRelated: some.string(),
    readAt: '2026-12-24',
    reused: false,
    offline: false,
    ...overrides,
  }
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
    seenIn: [1, 7, 25],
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
    opening: some.string(),
    callToAction: some.valueBetween(...Object.values(TiktokCallToAction)),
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
  const conclusionId = some.string()
  const crossReadingId = some.string()
  const formatTitle = some.string()
  const firstSource = makeTiktokWebEvidence()
  const secondSource = makeTiktokWebEvidence()
  const study = makeTiktokStudy()
  const ad = makeTiktokAd()
  const video = makeTiktokDescribedVideo()
  const claim = () => ({ text: some.string(), evidences: [firstSource] })

  return {
    collectedAt: '2026-12-24',
    queries: makeTiktokQueries(),
    notCollected: [],
    web: {
      pages: [firstSource.url, secondSource.url, study.url, video.evidence.url].map((url) => ({
        url,
        competitor: null,
        opened: true,
      })),
      searches: [{ text: some.string(), competitor: null }],
      notSearched: [],
    },
    summary: {
      opening: null,
      conclusions: [
        {
          id: conclusionId,
          text: some.string(),
          markets: [some.valueBetween(...Object.values(TiktokMarket))],
          certainty: some.valueBetween(...Object.values(TiktokCertainty)),
          evidences: [
            { ...firstSource, chapterId: TiktokChapterId.MARKET },
            { ...secondSource, chapterId: TiktokChapterId.CUSTOMERS },
          ],
        },
      ],
      explanation: some.string(),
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
      themes: { brazil: { missing: some.string() }, abroad: [] },
      ads: [ad],
      hashtags: { brazil: [], abroad: [] },
      studies: [study],
      studyWarnings: [],
      readings: {
        brazil: { suggests: some.string(), cannotConclude: some.string() },
        abroad: { suggests: some.string(), cannotConclude: some.string() },
      },
    },
    creators: {
      opening: null,
      fromTool: [makeTiktokCreator()],
      real: [],
      cited: [],
      webMentions: [],
      payments: [],
      searchedWords: [some.string()],
      foundInBrazil: 0,
    },
    opportunities: {
      opening: null,
      crossReading: [
        {
          id: crossReadingId,
          pain: some.string(),
          market: some.valueBetween(...Object.values(TiktokMarket)),
          customers: claim(),
          promisedBy: claim(),
          criticized: claim(),
          contentTheme: null,
          suggests: some.string(),
          doesNotProve: some.string(),
        },
      ],
      gaps: [
        {
          id: some.string(),
          crossReadingId,
          title: some.string(),
          pain: some.string(),
          missing: some.valueBetween(...Object.values(TiktokGapMissing)),
          searchedIn: some.string(),
          wouldConfirm: some.string(),
          whoCanCheck: some.string(),
        },
      ],
      formats: [
        {
          title: formatTitle,
          reason: some.string(),
          proof: some.string(),
          conclusionId,
          evidence: makeTiktokAnnotationEvidence(),
        },
      ],
      creatorsToContact: [
        {
          title: some.string(),
          reason: some.string(),
          proof: some.string(),
          conclusionId,
          evidence: makeTiktokAnnotationEvidence(),
        },
      ],
      tests: [
        {
          title: some.string(),
          formatTitle,
          format: some.string(),
          theme: some.string(),
          tone: some.valueBetween(...Object.values(TiktokTone)),
          openingExample: some.string(),
          inspiredByIds: [ad.id],
          publications: 3,
          metric: some.string(),
          unknown: some.string(),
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

export function makeTiktokRound(overrides: Partial<TiktokRoundProps> = {}): TiktokRound {
  return TiktokRound.create({
    projectId: createID(),
    data: makeTiktokRoundData(),
    createdAt: new Date(),
    savedAt: new Date(),
    ...overrides,
  })
}
