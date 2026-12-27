import { XPeriod, buildXCompetitor, buildXPost } from '@infra/http/__tests__/utils/x-payloads'

const POSTS_BY_SOURCE = [
  { source: 'recent', publishedOn: '2026-12-01', count: 30 },
  { source: 'search', publishedOn: '2026-11-05', count: 24 },
  { source: 'pinned', publishedOn: '2026-12-02', count: 1 },
  { source: 'reply', publishedOn: '2026-11-20', count: 15 },
] as const

const OPENED_POSTS_COUNT = 18
const MENTIONS_COUNT = 150
const REPLY_SIGNALS_COUNT = 72
const PEOPLE_COUNT = 10
const PEOPLE_RECENT_POSTS_COUNT = 10
const PEOPLE_POSTS_COUNT = 16
const PEOPLE_WITH_OPENED_POSTS_COUNT = 4
const OPENED_POSTS_PER_PERSON = 2
const DATE = '2026-11-02'

export function wide(length: number) {
  return '界'.repeat(length)
}

function tagged(index: number, length: number) {
  return `${String.fromCodePoint(0x4e00 + index)}${wide(length - 1)}`
}

function listOf<Item>(length: number, build: (index: number) => Item) {
  return Array.from({ length }, (_, index) => build(index))
}

function fillUrl(base: string, length: number) {
  return `${base}?q=${'a'.repeat(length - base.length - 3)}`
}

function buildPostUrl(handle: string, postId: number, length = 500) {
  return fillUrl(`https://x.com/${handle}/status/${postId}`, length)
}

const officialPostUrl = (index: number) => buildPostUrl('tldview', 1000 + index)
const mentionUrl = (index: number) => buildPostUrl('carla', 2000 + index)

const metrics = { views: 1000000, likes: 100000, replies: 10000, reposts: 10000, bookmarks: 10000 }

const video = {
  watched: 'full',
  firstScene: wide(300),
  firstLine: wide(300),
  beats: listOf(6, (index) => ({ second: index, shows: wide(200) })),
  productAppears: true,
  productAtSecond: 4,
  captions: true,
  person: true,
  finalCta: wide(200),
}

const names = listOf(10, () => wide(120))

function buildFullPosts() {
  const posts = POSTS_BY_SOURCE.flatMap(({ source, publishedOn, count }) =>
    Array.from({ length: count }, () => ({ source, publishedOn })),
  )

  return posts.map(({ source, publishedOn }, index) => {
    const isOpened = index < OPENED_POSTS_COUNT

    return {
      ...buildXPost({ handle: 'tldview', postId: String(1000 + index), publishedOn, likes: 10 }),
      url: officialPostUrl(index),
      source,
      text: wide(isOpened ? 2500 : 1000),
      textPt: isOpened ? wide(2500) : null,
      language: wide(120),
      format: 'video',
      threadLength: 25,
      videoDurationSeconds: 600,
      theme: tagged(index % 8, 120),
      cta: wide(200),
      links: listOf(3, () => ({
        url: fillUrl('https://tldv.io', 500),
        destination: 'home',
        placement: 'post',
        offer: wide(200),
      })),
      mentionedCompetitors: names,
      metrics,
      opened: isOpened,
      repliesRead: isOpened ? 20 : 0,
      imageText: isOpened ? wide(600) : null,
      structure: isOpened ? wide(300) : null,
      promise: isOpened ? wide(300) : null,
      whyItWorked: isOpened ? wide(400) : null,
      video: isOpened ? video : null,
      isReply: true,
      replyTo: {
        url: buildPostUrl('dani', 3000 + index, 120),
        text: wide(280),
        textPt: wide(280),
        publishedAt: DATE,
      },
    }
  })
}

function buildFullMentions() {
  return listOf(MENTIONS_COUNT, (index) => ({
    url: mentionUrl(index),
    publishedAt: DATE,
    text: wide(600),
    textPt: wide(600),
    language: wide(120),
    stance: 'comparison',
    rivals: names,
    metrics,
    metricsApproximate: false,
    speaker: { interest: 'none_declared', relation: 'former_customer', evidence: wide(160) },
    switch: { from: wide(120), to: wide(120), reason: wide(160), status: 'threatens' },
    brandResponse: {
      status: 'replied',
      by: 'person',
      date: DATE,
      url: buildPostUrl('ana', 4000 + index, 120),
      text: wide(280),
      textPt: wide(280),
    },
    eventId: tagged(index % 12, 20),
  }))
}

function buildFullSignals() {
  return listOf(REPLY_SIGNALS_COUNT + MENTIONS_COUNT, (index) => {
    const isReply = index < REPLY_SIGNALS_COUNT

    return {
      id: tagged(index, 20),
      origin: isReply ? 'reply' : 'mention',
      kind: 'question',
      topic: tagged(index % 15, 120),
      quote: wide(280),
      quotePt: wide(280),
      language: wide(120),
      date: DATE,
      sourceUrl: isReply
        ? officialPostUrl(index % OPENED_POSTS_COUNT)
        : mentionUrl(index - REPLY_SIGNALS_COUNT),
      brandReplied: isReply ? false : null,
      itemUrl: buildPostUrl('dani', 5000 + index, 120),
    }
  })
}

function buildFullPersonPost(personIndex: number, postIndex: number) {
  const isOpened =
    personIndex < PEOPLE_WITH_OPENED_POSTS_COUNT && postIndex < OPENED_POSTS_PER_PERSON

  return {
    url: buildPostUrl('ana', 6000 + personIndex * PEOPLE_POSTS_COUNT + postIndex, 120),
    publishedAt: DATE,
    source: postIndex < PEOPLE_RECENT_POSTS_COUNT ? 'recent' : 'search',
    about: 'company',
    text: wide(400),
    textPt: wide(400),
    textTruncated: false,
    theme: tagged(postIndex % 8, 120),
    opening: 'demo',
    language: wide(120),
    format: 'video',
    isThread: false,
    metrics,
    metricsApproximate: false,
    video: isOpened ? video : null,
    opened: isOpened,
    repliesRead: isOpened ? 20 : 0,
    whyItWorked: wide(300),
  }
}

function buildFullRepresentatives(period: XPeriod) {
  return listOf(PEOPLE_COUNT, (personIndex) => ({
    handle: tagged(personIndex, 120),
    name: wide(120),
    url: fillUrl('https://x.com/ana', 500),
    role: wide(120),
    followers: 1000000,
    followersApproximate: true,
    mainTopic: wide(120),
    evidenceType: 'company_post',
    evidence: wide(300),
    evidenceUrl: fillUrl('https://x.com/tldview', 500),
    foundVia: 'read_posts',
    roleType: 'founder',
    reading: {
      start: period.start,
      end: period.end,
      originalsRead: PEOPLE_RECENT_POSTS_COUNT,
      reachedLimit: false,
      isContinuous: true,
    },
    posts: listOf(PEOPLE_POSTS_COUNT, (postIndex) => buildFullPersonPost(personIndex, postIndex)),
  }))
}

function buildFullSearch(query: string) {
  return {
    query,
    status: 'done',
    resultsRead: 1000000,
    valid: 1000000,
    start: DATE,
    end: DATE,
    reachedLimit: false,
    outcome: 'confirmed_empty',
  }
}

export function buildFullXCompetitor(period: XPeriod) {
  const competitor = buildXCompetitor({ period, handle: 'tldview', posts: [] })
  const posts = buildFullPosts()
  const claim = { text: wide(400), evidenceUrls: listOf(3, officialPostUrl) }

  return {
    ...competitor,
    profile: {
      ...competitor.profile,
      handle: wide(120),
      url: fillUrl('https://x.com/tldview', 500),
      handleEvidence: wide(300),
      displayName: wide(120),
      bio: wide(600),
      website: fillUrl('https://tldv.io', 500),
    },
    coverage: competitor.coverage.map((quarter) => ({ ...quarter, query: wide(120) })),
    themes: listOf(8, (index) => ({ name: tagged(index, 120), description: wide(300) })),
    posts,
    signals: buildFullSignals(),
    mentions: buildFullMentions(),
    mentionSearches: listOf(8, () => ({ ...buildFullSearch(wide(200)), purpose: 'comparison' })),
    brandReplySearch: buildFullSearch(wide(200)),
    events: listOf(12, (index) => ({
      id: tagged(index, 20),
      kind: 'campaign',
      date: DATE,
      title: wide(160),
      evidenceUrls: listOf(6, (urlIndex) => buildPostUrl('tldview', 1000 + urlIndex, 120)),
    })),
    positioning: { promise: claim, audience: claim, proof: claim, difference: claim },
    summary: listOf(5, () => ({
      claim: wide(400),
      useForUs: wide(400),
      evidenceUrls: listOf(5, officialPostUrl),
    })),
    representatives: buildFullRepresentatives(period),
    representativeSearch: { queries: listOf(4, () => wide(120)), profilesOpened: 1000000 },
    limits: {
      postsSeen: posts.length,
      notes: wide(600),
      missing: listOf(40, () => ({ field: wide(120), reason: wide(300) })),
    },
  }
}
