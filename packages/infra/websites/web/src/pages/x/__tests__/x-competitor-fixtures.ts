import type { XCompetitor } from '@/api/models/x'
import { XStageStatus } from '@/api/models/x'
import {
  XCollectionStatus,
  type XCoverage,
  XCoverageStatus,
  XCtaType,
  XHandleSource,
  XOpening,
  type XPost,
  XPostFormat,
  type XQuarterNumber,
  XSearchCheckStatus,
  XSearchMethod,
  XPostSource,
  XProfileStatus,
  XVerification,
} from '@/api/models/x-competitor'
import type { XPostIndicator } from '@/api/models/x-indicators'
import { buildStages, COMPETITOR_NAMES } from '@/pages/x/__tests__/x-util-fixtures'

export const NAME = COMPETITOR_NAMES[0]

export function postUrl(number: number) {
  return `https://x.com/tldv/status/${number}`
}

export function buildPost(number: number, overrides: Partial<XPost> = {}): XPost {
  return {
    url: postUrl(number),
    publishedAt: '2026-11-10T12:00:00.000Z',
    source: XPostSource.RECENT,
    text: `Post numero ${number}`,
    textPt: null,
    textTruncated: false,
    language: 'en',
    format: XPostFormat.TEXT,
    isThread: false,
    threadLength: null,
    videoDurationSeconds: null,
    theme: null,
    opening: XOpening.DEMO,
    ctaType: XCtaType.NONE,
    cta: null,
    links: [],
    mentionedCompetitors: [],
    isPinned: false,
    isRepost: false,
    metrics: { views: 1000, likes: 10, replies: 2, reposts: 1, bookmarks: 3 },
    metricsApproximate: false,
    opened: true,
    repliesRead: 0,
    imageText: null,
    structure: null,
    promise: null,
    whyItWorked: null,
    video: null,
    isReply: null,
    replyTo: null,
    ...overrides,
  }
}

export function buildPostIndicator(
  number: number,
  overrides: Partial<XPostIndicator> = {},
): XPostIndicator {
  return {
    competitor: NAME,
    url: postUrl(number),
    interactions: number,
    multiple: 1.5,
    quarter: 1,
    quarterRank: null,
    ageDays: 30,
    interactionsPerThousandViews: 13,
    amongStrongest: true,
    ...overrides,
  }
}

const QUARTER_DATES: Record<XQuarterNumber, { start: string; end: string }> = {
  1: { start: '2025-12-02', end: '2026-03-01' },
  2: { start: '2026-03-02', end: '2026-06-01' },
  3: { start: '2026-06-02', end: '2026-09-01' },
  4: { start: '2026-09-02', end: '2026-12-01' },
}

export function buildCoverage(
  quarter: XQuarterNumber,
  status: XCoverageStatus = XCoverageStatus.DONE,
): XCoverage {
  return {
    ...QUARTER_DATES[quarter],
    quarter,
    query: 'from:tldv',
    method: XSearchMethod.TOP_TAB,
    resultsRead: 10,
    valid: 3,
    status,
    reachedLimit: false,
  }
}

export function buildFoundCompetitor(overrides: Partial<XCompetitor> = {}): XCompetitor {
  return {
    name: NAME,
    collectedAt: '2026-12-01T12:00:00.000Z',
    status: XCollectionStatus.COMPLETE,
    profile: {
      status: XProfileStatus.FOUND,
      handle: 'tldv',
      url: 'https://x.com/tldv',
      handleSource: XHandleSource.OFFICIAL_SITE,
      handleEvidence: 'rodapé do site',
      displayName: 'tl;dv',
      bio: 'Grave reuniões',
      website: 'https://tldv.io',
      joinedAt: '2020-03-02T00:00:00.000Z',
      followers: 16800,
      following: 120,
      totalPosts: 900,
      countsApproximate: false,
      verification: XVerification.GOLD,
    },
    period: { start: '2025-12-02', end: '2026-12-01' },
    stages: buildStages(XStageStatus.DONE),
    recent: {
      start: '2026-09-02',
      end: '2026-12-01',
      oldestPostRead: '2026-09-02',
      reachedLimit: false,
      wasInterrupted: false,
      isContinuous: true,
    },
    coverage: [],
    searchCheck: { status: XSearchCheckStatus.NOT_POSSIBLE, expected: 0, found: 0 },
    themes: [],
    posts: [],
    signals: [],
    mentions: [],
    mentionSearches: [],
    brandReplySearch: null,
    events: [],
    positioning: { promise: null, audience: null, proof: null, difference: null },
    summary: [],
    representatives: [],
    representativeSearch: { queries: [], profilesOpened: 0 },
    limits: { postsSeen: 0, notes: null, missing: [] },
    ...overrides,
  }
}
