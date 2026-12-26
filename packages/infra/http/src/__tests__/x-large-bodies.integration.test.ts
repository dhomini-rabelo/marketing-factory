import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { XCompetitorHttp, XRoundHttp } from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  approveCompetitors,
  buildXCompetitorPath,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'
import {
  buildXCategory,
  buildXCreators,
  buildXSynthesis,
} from '@infra/http/__tests__/utils/x-document-payloads'
import {
  XPeriod,
  buildXCompetitor,
  buildXPost,
  buildXPostUrl,
} from '@infra/http/__tests__/utils/x-payloads'

const OPENED_POSTS_COUNT = 18
const MEGABYTE = 1024 * 1024

const POSTS_BY_SOURCE = [
  { source: 'recent', publishedOn: '2026-12-01', count: 30 },
  { source: 'search', publishedOn: '2026-11-05', count: 24 },
  { source: 'pinned', publishedOn: '2026-12-02', count: 1 },
] as const

function buildLargePosts() {
  const posts = POSTS_BY_SOURCE.flatMap(({ source, publishedOn, count }) =>
    Array.from({ length: count }, () => ({ source, publishedOn })),
  )

  return posts.map(({ source, publishedOn }, index) => {
    const isOpened = index < OPENED_POSTS_COUNT
    const post = buildXPost({
      handle: 'tldview',
      postId: String(1000 + index),
      publishedOn,
      likes: 10,
      source,
    })

    return {
      ...post,
      text: 'a'.repeat(isOpened ? 2500 : 1000),
      opened: isOpened,
      repliesRead: isOpened ? 1 : 0,
      structure: isOpened ? 'Problema, demo, chamada' : null,
      promise: isOpened ? 'Nunca mais anotar' : null,
      whyItWorked: isOpened ? 'Mostra o resultado cedo' : null,
    }
  })
}

function buildLargeMentions() {
  return Array.from({ length: 60 }, (_, index) => ({
    url: buildXPostUrl('carla', String(2000 + index)),
    publishedAt: '2026-11-02',
    text: 'm'.repeat(600),
    textPt: null,
    language: 'en',
    stance: 'comparison',
    rivals: ['Otter.ai'],
    metrics: { views: 100, likes: 1, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    speaker: { interest: 'none_declared', relation: 'customer', evidence: null },
    switch: null,
    brandResponse: {
      status: 'none_public',
      by: null,
      date: null,
      url: null,
      text: null,
      textPt: null,
    },
    eventId: null,
  }))
}

function buildLargeCompetitor(period: XPeriod) {
  const competitor = buildXCompetitor({ period, handle: 'tldview', posts: [] })
  const posts = buildLargePosts()

  return {
    ...competitor,
    posts,
    mentions: buildLargeMentions(),
    limits: { ...competitor.limits, postsSeen: posts.length },
  }
}

const OVER_X_LIMIT = 5 * MEGABYTE

function wide(length: number) {
  return '界'.repeat(length)
}

function listOf<Item>(length: number, build: (index: number) => Item) {
  return Array.from({ length }, (_, index) => build(index))
}

function buildHeavyCompetitor(period: XPeriod) {
  const competitor = buildLargeCompetitor(period)
  const link = `https://x.com/${'a'.repeat(480)}`
  const names = listOf(10, () => wide(120))

  return {
    ...competitor,
    posts: competitor.posts.map((post) => ({
      ...post,
      text: wide(post.opened ? 2500 : 1000),
      textPt: post.opened ? wide(2500) : null,
      cta: wide(200),
      mentionedCompetitors: names,
      imageText: post.opened ? wide(600) : null,
      structure: post.opened ? wide(300) : null,
      promise: post.opened ? wide(300) : null,
      whyItWorked: post.opened ? wide(400) : null,
      links: listOf(3, () => ({
        url: link,
        destination: 'home',
        placement: 'post',
        offer: wide(200),
      })),
    })),
    mentions: competitor.mentions.map((mention) => ({
      ...mention,
      text: wide(600),
      textPt: wide(600),
      rivals: names,
    })),
  }
}

describe('x large bodies', () => {
  let app: TestApp
  let round: { id: string; path: string }

  beforeAll(async () => {
    app = await createTestApp()
    const projectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, projectId)
    round = await openXRound(app.baseUrl, projectId)
  })

  afterAll(async () => {
    await app.dispose()
  })

  function send<Body = ErrorBody>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  async function readRound() {
    return (await send<XRoundHttp>('GET', round.path)).body
  }

  it('refuses a body above 5 MB in every document and asks not to split it', async () => {
    const { period } = await readRound()
    const padding = 'a'.repeat(OVER_X_LIMIT)
    const documents = [
      [buildXCompetitorPath(round.path, 'tl;dv'), buildLargeCompetitor(period)],
      [`${round.path}/creators`, buildXCreators()],
      [`${round.path}/category`, buildXCategory()],
      [`${round.path}/synthesis`, buildXSynthesis()],
    ] as const

    for (const [path, document] of documents) {
      const refused = await send('PUT', path, { ...document, padding })

      expect([refused.status, refused.body.error.code]).toEqual([413, 'PAYLOAD_TOO_LARGE'])
      expect(refused.body.error.message).toContain('larger than 5 MB: nothing was saved')
      expect(refused.body.error.message).toContain('do not split it')
      expect(refused.body.error.message).not.toContain('smaller parts')
    }

    expect(await readRound()).toMatchObject({
      savedCompetitorsCount: 0,
      creators: null,
      category: null,
      synthesis: null,
    })
  })

  it('saves a full competitor above 100 kB', async () => {
    const path = buildXCompetitorPath(round.path, 'tl;dv')
    const document = buildLargeCompetitor((await readRound()).period)

    const saved = await send('PUT', path, document)
    const competitor = (await send<XCompetitorHttp>('GET', path)).body

    expect(JSON.stringify(document).length).toBeGreaterThan(100 * 1024)
    expect(saved.status).toBe(201)
    expect(competitor.posts).toHaveLength(55)
    expect(competitor.mentions).toHaveLength(60)
  })

  it('saves a full competitor of multibyte text above 1 MB and reads it back whole', async () => {
    const path = buildXCompetitorPath(round.path, 'Otter.ai')
    const document = buildHeavyCompetitor((await readRound()).period)
    const size = Buffer.byteLength(JSON.stringify(document))

    const saved = await send('PUT', path, document)
    const competitor = (await send<XCompetitorHttp>('GET', path)).body

    expect(size).toBeGreaterThan(1.3 * MEGABYTE)
    expect(size).toBeLessThan(OVER_X_LIMIT)
    expect(saved.status).toBe(201)
    expect(competitor.posts[0].text).toBe(wide(2500))
    expect(competitor.mentions[59].textPt).toBe(wide(600))
  })
})
