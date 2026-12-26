export const X_ROUND_STARTED_AT = '2026-12-26T09:00:00-03:00'
export const X_COLLECTED_AT = '2026-12-26T10:00:00-03:00'
export const X_TODAY = '2026-12-26'
export const X_RECENT_START = '2026-09-27'

export type XQuarter = {
  quarter: number
  start: string
  end: string
}

export type XPeriod = {
  start: string
  end: string
  quarters: XQuarter[]
}

export function buildXRound(startedAt = X_ROUND_STARTED_AT) {
  return { tool: 'grok-bot', startedAt, note: null }
}

export function buildXPostUrl(handle: string, postId: string) {
  return `https://x.com/${handle}/status/${postId}`
}

type XPostInput = {
  handle: string
  postId: string
  publishedOn: string
  likes: number
  source?: 'recent' | 'search' | 'pinned'
}

export function buildXPost({ handle, postId, publishedOn, likes, source = 'recent' }: XPostInput) {
  return {
    url: buildXPostUrl(handle, postId),
    publishedAt: publishedOn,
    source,
    text: `Post ${postId} about meeting notes`,
    textPt: null,
    textTruncated: false,
    language: 'en',
    format: 'text',
    isThread: false,
    threadLength: null,
    videoDurationSeconds: null,
    theme: 'Meeting notes',
    opening: 'demo',
    ctaType: 'none',
    cta: null,
    links: [],
    mentionedCompetitors: [],
    isPinned: source === 'pinned',
    isRepost: false,
    metrics: { views: likes * 100, likes, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    opened: false,
    repliesRead: 0,
    imageText: null,
    structure: null,
    promise: null,
    whyItWorked: null,
    video: null,
    isReply: false,
    replyTo: null,
  }
}

export type XPost = ReturnType<typeof buildXPost>

function buildXCoverage(period: XPeriod) {
  return period.quarters.map(({ quarter, start, end }) => ({
    quarter,
    start,
    end,
    query: `from:tldv since:${start} until:${end}`,
    method: 'top_tab',
    resultsRead: 10,
    valid: 5,
    status: 'done',
    reachedLimit: false,
  }))
}

type XCompetitorInput = {
  period: XPeriod
  handle: string
  posts: XPost[]
}

export function buildXCompetitor({ period, handle, posts }: XCompetitorInput) {
  const profileUrl = `https://x.com/${handle}`

  return {
    collectedAt: X_COLLECTED_AT,
    status: 'complete',
    profile: {
      status: 'found',
      handle,
      url: profileUrl,
      handleSource: 'official_site',
      handleEvidence: 'Link no rodapé do site oficial',
      displayName: 'tl;dv',
      bio: 'AI meeting notes',
      website: 'https://tldv.io',
      joinedAt: '2020-05',
      followers: 5000,
      following: 100,
      totalPosts: 900,
      countsApproximate: true,
      verification: 'gold',
    },
    period: { start: period.start, end: period.end },
    stages: {
      recent: 'done',
      best: 'done',
      inside: 'done',
      conversations: 'done',
      mentions: 'done',
      reputation: 'done',
      people: 'done',
    },
    recent: {
      start: X_RECENT_START,
      end: X_TODAY,
      oldestPostRead: X_RECENT_START,
      reachedLimit: false,
      wasInterrupted: false,
      isContinuous: true,
    },
    coverage: buildXCoverage(period),
    searchCheck: { status: 'passed', expected: 3, found: 3 },
    themes: [{ name: 'Meeting notes', description: 'Anotações automáticas de reunião' }],
    posts,
    signals: [],
    mentions: [],
    mentionSearches: [
      {
        query: '@tldview',
        status: 'done',
        resultsRead: 0,
        valid: 0,
        purpose: 'handle',
        start: null,
        end: null,
        reachedLimit: false,
        outcome: 'confirmed_empty',
      },
    ],
    brandReplySearch: {
      query: `from:${handle} filter:replies`,
      status: 'done',
      resultsRead: 0,
      valid: 0,
      start: null,
      end: null,
      reachedLimit: false,
      outcome: 'confirmed_empty',
    },
    events: [],
    positioning: { promise: null, audience: null, proof: null, difference: null },
    summary: ['Demo curta', 'Ritmo semanal', 'Foco em integrações'].map((claim) => ({
      claim,
      evidenceUrls: [profileUrl],
      useForUs: 'Testar o mesmo formato',
    })),
    representatives: [],
    representativeSearch: { queries: ['tl;dv founder'], profilesOpened: 0 },
    limits: { postsSeen: posts.length, notes: null, missing: [] },
  }
}
