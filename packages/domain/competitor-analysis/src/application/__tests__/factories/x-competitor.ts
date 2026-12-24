import {
  XAffiliationEvidenceType,
  XCtaType,
  XMention,
  XMentionStance,
  XMetrics,
  XOpening,
  XPost,
  XPostFormat,
  XPostSource,
  XRepresentative,
  XRepresentativeSource,
  XVideo,
  XVideoWatched,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export function makeXMetrics(overrides: Partial<XMetrics> = {}): XMetrics {
  return { views: 100, likes: 10, replies: 2, reposts: 1, bookmarks: null, ...overrides }
}

export function makeXPost(overrides: Partial<XPost> = {}): XPost {
  return {
    url: 'https://x.com/acme/status/100',
    publishedAt: '2026-12-01',
    source: XPostSource.RECENT,
    text: 'Meeting notes without typing',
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
    ...overrides,
  }
}

export function makeXVideo(overrides: Partial<XVideo> = {}): XVideo {
  return {
    watched: XVideoWatched.FULL,
    firstScene: 'A call being recorded',
    firstLine: null,
    beats: [
      { second: 0, shows: 'call' },
      { second: 5, shows: 'notes' },
    ],
    productAppears: true,
    productAtSecond: 5,
    captions: true,
    person: false,
    finalCta: null,
    ...overrides,
  }
}

export function makeXMention(overrides: Partial<XMention> = {}): XMention {
  return {
    url: 'https://x.com/i/status/200',
    publishedAt: '2026-11-20',
    text: 'Acme saved my week',
    textPt: null,
    language: 'en',
    stance: XMentionStance.PRAISE,
    rivals: [],
    metrics: makeXMetrics(),
    metricsApproximate: false,
    ...overrides,
  }
}

export function makeXRepresentative(overrides: Partial<XRepresentative> = {}): XRepresentative {
  return {
    handle: 'ana',
    name: 'Ana',
    url: 'https://x.com/ana',
    role: null,
    followers: null,
    followersApproximate: false,
    mainTopic: null,
    evidenceType: XAffiliationEvidenceType.BIO,
    evidence: 'CEO at Acme',
    evidenceUrl: null,
    foundVia: XRepresentativeSource.READ_POSTS,
    posts: [],
    ...overrides,
  }
}
