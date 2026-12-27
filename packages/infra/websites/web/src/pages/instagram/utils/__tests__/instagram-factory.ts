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
    ...overrides,
  }
}

export function buildInstagramPostDetail(
  overrides: Partial<InstagramPostDetail> = {},
): InstagramPostDetail {
  const { topics: _topics, facts, ...post } = buildInstagramPost({ code: overrides.code })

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
