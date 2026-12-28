import {
  type InstagramCollectedLinks,
  type InstagramCollectionProgress,
  InstagramCollectionStatus,
  type InstagramCollectionSummary,
  InstagramFormat,
  InstagramLanguage,
  type InstagramLibrary,
  type InstagramLibraryPost,
  type InstagramLink,
  InstagramLinkOrigin,
  InstagramOpenedBy,
  type InstagramPostDetail,
  type InstagramProfile,
  InstagramPublishedAtSource,
  InstagramStepStatus,
  InstagramTopic,
  InstagramTopicOrigin,
  type InstagramTopicSummary,
  type InstagramCreator,
  InstagramCreatorConnectionKind,
  InstagramCreatorFollowersOrigin,
  InstagramCreatorFoundThroughKind,
  type InstagramCreators,
  InstagramExternalExcerptKind,
  type InstagramExternalPage,
  InstagramExternalPageKind,
  type InstagramExternalPages,
  InstagramAccountType,
  InstagramCommentKind,
  type InstagramComparisons,
  type InstagramCommentReading,
  type InstagramAnswer,
  type InstagramAnswers,
  InstagramAnswerState,
  type InstagramBrandSheet,
  InstagramCertaintyLevel,
  InstagramExternalMarket,
  InstagramSheetField,
  type InstagramSummary,
  type InstagramSummaryResponse,
} from '@/api/models/instagram'

export function buildInstagramPost(
  overrides: Partial<InstagramLibraryPost> = {},
): InstagramLibraryPost {
  const code = overrides.code ?? 'post1'
  const link = `https://www.instagram.com/p/${code}/`

  return {
    code,
    link,
    account: 'conta',
    accountType: null,
    language: InstagramLanguage.PORTUGUESE,
    publishedAt: '2026-12-01T12:00:00.000Z',
    publishedAtSource: InstagramPublishedAtSource.LINK_CODE,
    format: InstagramFormat.VIDEO,
    readAt: '2026-12-20T12:00:00.000Z',
    unavailableSince: null,
    topics: [InstagramTopic.AI_MEETING_NOTES],
    facts: {
      likes: 120,
      comments: 8,
      durationSeconds: 30,
      firstSentence: 'Pare de anotar reunião.',
      caption: 'Pare de anotar reunião. Veja como.',
      captionHashtags: [],
      mentionedBrands: [],
      screenText: null,
      whatHappens: null,
      ending: null,
      speechLanguage: 'pt',
      asksForWordComment: false,
      likesReadAt: '2026-12-20T12:00:00.000Z',
      commentsReadAt: '2026-12-20T12:00:00.000Z',
    },
    claudeReading: {
      openingType: null,
      opening: 'Uma pessoa fala para a câmera.',
      structure: null,
      whyItWorked: null,
      comparedWith: null,
      tone: null,
      usesHumor: null,
      videoKind: null,
      productMoment: null,
      whoAppears: null,
      speechOrText: null,
      endingType: null,
      narrowSubjects: null,
    },
    notMeasured: {},
    viewsPerFollower: 2,
    viewsPerFollowerReason: null,
    timesNormal: 3,
    timesNormalReason: null,
    timesNormalMark: null,
    publicPageViews: { value: 2000, readAt: '2026-12-20T12:00:00.000Z', reason: null },
    followers: { value: 1000, readAt: '2026-12-20T12:00:00.000Z', reason: null, source: link },
    videoTabViews: {
      value: 3000,
      readAt: '2026-12-20T12:00:00.000Z',
      reason: null,
      handle: 'conta',
    },
    readCommentsCount: null,
    ...overrides,
  }
}

export function buildInstagramPostDetail(
  overrides: Partial<InstagramPostDetail> = {},
): InstagramPostDetail {
  const {
    topics: _topics,
    readCommentsCount: _readCommentsCount,
    facts,
    ...post
  } = buildInstagramPost({ code: overrides.code })

  return {
    ...post,
    topics: [
      {
        topic: InstagramTopic.AI_MEETING_NOTES,
        confirmed: true,
        reason: 'fala de anotar reunião',
        origin: InstagramTopicOrigin.HASHTAG,
        source: 'anotacoes',
      },
    ],
    facts: { ...facts, speech: null },
    commentReading: null,
    ...overrides,
  }
}

export function buildInstagramTopicSummary(
  overrides: Partial<InstagramTopicSummary> = {},
): InstagramTopicSummary {
  return {
    topic: InstagramTopic.AI_MEETING_NOTES,
    posts: 1,
    accounts: 1,
    byLanguage: { pt: 1, en: 0 },
    checkedByLanguage: { pt: 1, en: 0 },
    discarded: 0,
    discardedAfterWatching: 0,
    typicalViews: null,
    typicalViewsReason: null,
    ...overrides,
  }
}

export function buildInstagramLibrary(
  overrides: Partial<InstagramLibrary> = {},
): InstagramLibrary {
  const posts = overrides.posts ?? [buildInstagramPost()]

  return {
    collectionId: 'c1',
    totalPosts: posts.length,
    topicOrder: Object.values(InstagramTopic),
    topics: Object.values(InstagramTopic).map((topic) =>
      buildInstagramTopicSummary({ topic, posts: 0, accounts: 0 }),
    ),
    posts,
    postsWithoutConfirmedTopic: [],
    ...overrides,
  }
}

export function buildInstagramCollectionSummary(
  overrides: Partial<InstagramCollectionSummary> = {},
): InstagramCollectionSummary {
  return {
    id: 'c1',
    startedAt: '2026-12-20',
    openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
    status: InstagramCollectionStatus.PARTIAL,
    isLatest: true,
    ...overrides,
  }
}

export function buildInstagramCollectionProgress(
  overrides: Partial<InstagramCollectionProgress> = {},
): InstagramCollectionProgress {
  return {
    id: 'c1',
    startedAt: '2026-12-20',
    status: InstagramCollectionStatus.PARTIAL,
    steps: [1, 2].map((step) => ({
      step,
      status: InstagramStepStatus.NOT_STARTED,
      sessions: 0,
      missing: [],
    })),
    pages: {
      grok: { used: 0, limit: 120 },
      claudeInstagram: { used: 0, limit: 500 },
      external: { used: 0, limit: 100 },
    },
    posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
    ...overrides,
  }
}

export function buildInstagramLink(overrides: Partial<InstagramLink> = {}): InstagramLink {
  return {
    origin: InstagramLinkOrigin.VIDEO_TAB,
    source: 'conta',
    code: 'post1',
    position: 1,
    format: InstagramFormat.VIDEO,
    videoTabViews: 3000,
    videoTabViewsReason: null,
    readAt: '2026-12-20T12:00:00.000Z',
    openedVideo: null,
    ...overrides,
  }
}

export function buildInstagramProfile(
  overrides: Partial<InstagramProfile> = {},
): InstagramProfile {
  return {
    handle: 'conta',
    competitorId: null,
    confirmationEvidence: null,
    language: null,
    followers: null,
    followersReadAt: null,
    followersSource: null,
    notMeasured: {},
    ...overrides,
  }
}

export function buildInstagramCollectedLinks(
  overrides: Partial<InstagramCollectedLinks> = {},
): InstagramCollectedLinks {
  return { links: [], profiles: [], hashtags: [], notMeasured: [], selected: [], ...overrides }
}

export function buildInstagramCreator(
  overrides: Partial<InstagramCreator> = {},
): InstagramCreator {
  const handle = overrides.handle ?? 'criadora'

  return {
    handle,
    profileUrl: `https://www.instagram.com/${handle}/`,
    language: InstagramLanguage.PORTUGUESE,
    readAt: '2026-12-24T12:00:00.000Z',
    accountType: InstagramAccountType.CREATOR,
    area: null,
    areaDetail: null,
    audience: null,
    profileUnavailable: null,
    followers: {
      value: 12000,
      asPublished: '12 mil',
      readAt: '2026-12-24T12:00:00.000Z',
      sourceUrl: null,
      dateOnSource: null,
      isInstagramOnly: true,
      origin: InstagramCreatorFollowersOrigin.PROFILE,
    },
    foundThrough: [
      {
        kind: InstagramCreatorFoundThroughKind.HASHTAG,
        source: 'anotacoes',
        url: null,
        foundAt: '2026-12-23T12:00:00.000Z',
      },
    ],
    connections: [
      {
        kind: InstagramCreatorConnectionKind.TAG,
        brand: 'tl;dv',
        url: 'https://www.instagram.com/p/post1/',
        readAt: '2026-12-24T12:00:00.000Z',
      },
    ],
    hasPartnershipNotice: false,
    habitualViews: { median: 4000, lowest: 900, highest: 20000, measuredVideos: 8 },
    lastVideo: { publishedAt: '2026-12-20T12:00:00.000Z', tabReadAt: '2026-12-24T12:00:00.000Z' },
    citedTools: ['Notion'],
    videos: [{ code: 'post1', timesNormal: 2.5, reason: null }],
    isInLibrary: true,
    notMeasured: {},
    ...overrides,
  }
}

export function buildInstagramCreators(
  overrides: Partial<InstagramCreators> = {},
): InstagramCreators {
  return {
    collectionId: 'c1',
    creators: [buildInstagramCreator()],
    summary: [
      InstagramLanguage.PORTUGUESE,
      InstagramLanguage.ENGLISH,
      InstagramLanguage.OTHER,
    ].map((language) => ({
      language,
      total: language === InstagramLanguage.PORTUGUESE ? 1 : 0,
      measured: language === InstagramLanguage.PORTUGUESE ? 1 : 0,
      medianViews: null,
      aboveNormal: null,
      belowNormal: null,
      withoutResult: null,
      withResult: language === InstagramLanguage.PORTUGUESE ? 1 : 0,
      medianTimesNormal: null,
      connectionsMeasured: language === InstagramLanguage.PORTUGUESE ? 1 : 0,
      withConnection: language === InstagramLanguage.PORTUGUESE ? 1 : null,
    })),
    ...overrides,
  }
}

export function buildInstagramExternalPage(
  overrides: Partial<InstagramExternalPage> = {},
): InstagramExternalPage {
  return {
    url: 'https://example.com/study',
    readAt: '2026-12-26T18:00:00.000Z',
    kind: InstagramExternalPageKind.STUDY,
    publisher: 'Example Research',
    unavailableReason: null,
    facts: [
      {
        id: 'F-01',
        statement: 'Reels reach more people than photos',
        excerpt: 'Reels had twice the reach of photos',
        excerptKind: InstagramExternalExcerptKind.QUOTE,
        figure: '2x',
        sample: '1,000 accounts',
        publishedAt: '06/2026',
        market: null,
        isSelfDeclared: false,
        questionIds: ['3.1'],
        subject: null,
        subjectMentions: null,
      },
    ],
    notMeasured: { 'facts.F-01.market': 'the page does not say' },
    ...overrides,
  }
}

export function buildInstagramExternalPages(
  overrides: Partial<InstagramExternalPages> = {},
): InstagramExternalPages {
  return { collectionId: 'c1', pages: [buildInstagramExternalPage()], ...overrides }
}

export function buildInstagramCommentReading(
  overrides: Partial<InstagramCommentReading> = {},
): InstagramCommentReading {
  return {
    readAt: '2026-12-24T18:00:00.000Z',
    comments: [
      {
        number: 1,
        text: 'Qual ferramenta grava a chamada?',
        kind: InstagramCommentKind.QUESTION,
        subject: 'gravação',
        toolMentioned: null,
      },
    ],
    readCount: 1,
    totalCount: 27,
    notMeasured: {},
    ...overrides,
  }
}

export function buildInstagramAnswer(overrides: Partial<InstagramAnswer> = {}): InstagramAnswer {
  return {
    questionId: '1.1',
    updatedAt: '2026-12-26T12:00:00.000Z',
    state: InstagramAnswerState.ANSWERED,
    answers: [
      { market: InstagramExternalMarket.BOTH, text: 'Quem vende anota reunião com aplicativo.' },
    ],
    shortAnswer: 'Quem vende já usa aplicativo de ata.',
    certainty: { level: InstagramCertaintyLevel.MEDIUM, reason: 'Só um post e uma página.' },
    sources: {
      posts: [{ code: 'post1', link: 'https://www.instagram.com/p/post1/', account: 'conta' }],
      facts: [
        {
          id: 'fact1',
          statement: 'Times comerciais gravam reuniões.',
          excerpt: 'Times comerciais gravam reuniões.',
          excerptKind: InstagramExternalExcerptKind.QUOTE,
          figure: null,
          sample: null,
          publisher: 'Estudo',
          url: 'https://example.com/estudo',
          publishedAt: null,
          readAt: '2026-12-20T12:00:00.000Z',
          market: InstagramExternalMarket.BRAZIL,
          isSelfDeclared: null,
        },
      ],
      creators: [],
      profiles: [],
      comments: [],
    },
    counts: [],
    patterns: [],
    visuals: [],
    unanswered: [],
    ...overrides,
  }
}

export function buildInstagramAnswers(
  overrides: Partial<InstagramAnswers> = {},
): InstagramAnswers {
  return { answers: [buildInstagramAnswer()], ...overrides }
}

export function buildInstagramSummary(
  overrides: Partial<InstagramSummary> = {},
): InstagramSummary {
  return {
    title: 'O que a pesquisa mostrou',
    paragraph: 'Quem vende já usa aplicativo de ata.',
    questionIds: ['1.1'],
    findings: [
      {
        title: 'O humor de escritório aparece',
        detail: null,
        posts: [{ code: 'post1', link: 'https://www.instagram.com/p/post1/', account: 'conta' }],
        counts: [],
      },
    ],
    updatedAt: '2026-12-26T12:00:00.000Z',
    ...overrides,
  }
}

export function buildInstagramSummaryResponse(
  overrides: Partial<InstagramSummaryResponse> = {},
): InstagramSummaryResponse {
  return { summary: buildInstagramSummary(), ...overrides }
}

export function buildInstagramBrandSheet(
  overrides: Partial<InstagramBrandSheet> = {},
): InstagramBrandSheet {
  return {
    competitor: { id: 'tl;dv', name: 'tl;dv' },
    accounts: ['tldv.io'],
    followers: {
      value: 154559,
      readAt: '2026-12-24T12:00:00.000Z',
      source: 'https://www.instagram.com/p/post1/',
      reason: null,
    },
    posts: {
      own: [
        {
          code: 'post1',
          link: 'https://www.instagram.com/p/post1/',
          account: 'tldv.io',
          publishedAt: '2026-12-01T12:00:00.000Z',
          views: 1000,
        },
      ],
      mentioning: [],
    },
    opening: { openingType: null, count: 0, watched: 1 },
    comments: { read: 0, kinds: null },
    outside: Object.values(InstagramSheetField).map((field) => ({
      field,
      statement: null,
      figure: null,
      url: null,
      readAt: null,
      reason: 'nenhuma página gravada traz este dado',
    })),
    ...overrides,
  }
}

export function buildInstagramComparisons(
  overrides: Partial<InstagramComparisons> = {},
): InstagramComparisons {
  return {
    collectionId: 'collection1',
    readAt: '2026-12-20T12:00:00.000Z',
    bestAgainstCommon: {
      watchedBrandVideos: 0,
      comparableBrandVideos: 0,
      best: [],
      common: [],
      characteristics: [],
    },
    openings: { rows: [], unclassifiedVideos: 0 },
    product: { groups: [], unclassifiedVideos: 0 },
    languages: [],
    subjects: {
      names: [],
      libraryPosts: 0,
      classifiedPosts: 0,
      gaps: [],
      closest: [],
      crowded: [],
      crowdedCoverage: { comparableVideos: 0, withSubject: 0, withOpening: 0, undecided: 0 },
    },
    ...overrides,
  }
}
