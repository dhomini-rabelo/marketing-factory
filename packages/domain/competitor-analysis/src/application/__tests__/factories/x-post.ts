import { makeXCompetitorDocument } from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import {
  XCompetitorDocument,
  XCtaType,
  XMetrics,
  XOpening,
  XPost,
  XPostFormat,
  XPostSource,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export function makeXMetrics(overrides: Partial<XMetrics> = {}): XMetrics {
  return { views: null, likes: 0, replies: 0, reposts: 0, bookmarks: null, ...overrides }
}

export function makeXPost(number: number, overrides: Partial<XPost> = {}): XPost {
  return {
    url: `https://x.com/acme/status/${number}`,
    publishedAt: '2026-12-01',
    source: XPostSource.RECENT,
    text: 'Post',
    textPt: null,
    textTruncated: false,
    language: 'en',
    format: XPostFormat.TEXT,
    isThread: false,
    threadLength: null,
    videoDurationSeconds: null,
    theme: null,
    opening: XOpening.OTHER,
    ctaType: XCtaType.NONE,
    cta: null,
    links: [],
    mentionedCompetitors: [],
    isPinned: false,
    isRepost: false,
    metrics: makeXMetrics(),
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
    ...overrides,
  }
}

export function makeXReadDocument(
  overrides: Partial<XCompetitorDocument> = {},
): XCompetitorDocument {
  return makeXCompetitorDocument({
    recent: {
      start: '2026-09-28',
      end: '2026-12-26',
      oldestPostRead: '2026-10-10',
      reachedLimit: false,
      wasInterrupted: false,
      isContinuous: true,
    },
    ...overrides,
  })
}
