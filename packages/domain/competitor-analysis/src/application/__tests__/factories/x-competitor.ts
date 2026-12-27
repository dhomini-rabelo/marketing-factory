import {
  XAffiliationEvidenceType,
  XBrandResponseStatus,
  XCtaType,
  XMention,
  XMentionStance,
  XMetrics,
  XOpening,
  XPersonPostAbout,
  XPersonPostSource,
  XPost,
  XPostFormat,
  XPostSource,
  XRepresentative,
  XRepresentativePost,
  XRepresentativeSource,
  XSpeakerInterest,
  XSpeakerRelation,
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
    isReply: false,
    replyTo: null,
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
    speaker: {
      interest: XSpeakerInterest.NONE_DECLARED,
      relation: XSpeakerRelation.UNKNOWN,
      evidence: null,
    },
    switch: null,
    brandResponse: {
      status: XBrandResponseStatus.NONE_PUBLIC,
      by: null,
      date: null,
      url: null,
      text: null,
      textPt: null,
    },
    eventId: null,
    ...overrides,
  }
}

export function makeXRepresentativePost(
  overrides: Partial<XRepresentativePost> = {},
): XRepresentativePost {
  return {
    url: 'https://x.com/ana/status/300',
    publishedAt: '2026-12-01',
    text: 'We shipped a new summary',
    textTruncated: false,
    format: XPostFormat.TEXT,
    metrics: makeXMetrics(),
    metricsApproximate: false,
    source: XPersonPostSource.RECENT,
    about: XPersonPostAbout.PRODUCT,
    textPt: null,
    theme: null,
    opening: XOpening.OTHER,
    language: 'en',
    isThread: false,
    video: null,
    opened: false,
    repliesRead: 0,
    whyItWorked: null,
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
    roleType: null,
    reading: {
      start: '2025-12-26',
      end: '2026-12-26',
      originalsRead: countRecentPosts(overrides.posts ?? []),
      reachedLimit: false,
      isContinuous: true,
    },
    posts: [],
    ...overrides,
  }
}

function countRecentPosts(posts: XRepresentativePost[]) {
  return posts.filter((post) => post.source === XPersonPostSource.RECENT).length
}
