import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { CompetitorHttp } from '@infra/http/presenters/competitor-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type {
  XCompetitorHttp,
  XIndicatorsHttp,
  XRoundHttp,
} from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { buildXFilledCompetitor } from '@infra/http/__tests__/utils/x-document-payloads'
import {
  buildXCompetitor,
  buildXPost,
  buildXPostUrl,
  buildXRound,
  XPeriod,
  XPost,
} from '@infra/http/__tests__/utils/x-payloads'

const NAMES = ['tl;dv', 'Fireflies.ai', 'Otter.ai']
const HANDLE = 'tldview'
const MEDIAN_KEY = 'competitor/tl%3Bdv/medianInteractions'
const OLD_STRONG_POST_URL = buildXPostUrl(HANDLE, '500')

const recentPosts = [
  buildXPost({ handle: HANDLE, postId: '101', publishedOn: '2026-10-06', likes: 40 }),
  buildXPost({ handle: HANDLE, postId: '102', publishedOn: '2026-11-10', likes: 60 }),
  buildXPost({ handle: HANDLE, postId: '103', publishedOn: '2026-12-15', likes: 100 }),
]

const oldStrongPost = buildXPost({
  handle: HANDLE,
  postId: '500',
  publishedOn: '2026-07-20',
  likes: 1000,
  source: 'search',
})

const oldPartialCollection = readFileSync(
  new URL('./fixtures/x-tldv-partial.json', import.meta.url),
  'utf8',
)

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

function buildApprovedCompetitor(name: string) {
  return {
    name,
    role: 'main',
    marketFocus: 'Reuniões',
    services: 'Transcrição',
    features: 'Resumo',
    audience: 'Times',
    rationale: 'Aparece nas buscas',
    url: `https://${name.toLowerCase()}.example`,
  }
}

describe('x routes pilot', () => {
  let app: TestApp
  let projectId: string
  let roundsPath: string
  let roundId: string
  let period: XPeriod

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec(
      'DELETE FROM x_round_documents; DELETE FROM x_round_competitors; DELETE FROM x_rounds; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
    roundsPath = `/projects/${projectId}/channels/x/rounds`

    await approveCompetitors()

    const round = await sendJson<{ id: string }>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: roundsPath,
      body: buildXRound(),
    })
    expect(round.status).toBe(201)
    roundId = round.body.id
    period = (await readRound()).body.period
  })

  async function approveCompetitors() {
    await sendJson<{ competitors: CompetitorHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/competitors`,
      body: { competitors: NAMES.map((name) => buildApprovedCompetitor(name)) },
    })
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/competitors-approval`,
      body: { approved: true },
    })
  }

  function competitorPath() {
    return `${roundsPath}/${roundId}/competitors/${encodeURIComponent('tl;dv')}`
  }

  function saveCompetitor(posts: XPost[]) {
    return sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: competitorPath(),
      body: buildXCompetitor({ period, handle: HANDLE, posts }),
    })
  }

  function readRound() {
    return sendJson<XRoundHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `${roundsPath}/${roundId}`,
    })
  }

  function readCompetitor() {
    return sendJson<XCompetitorHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: competitorPath(),
    })
  }

  function readIndicators() {
    return sendJson<XIndicatorsHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `${roundsPath}/${roundId}/indicators`,
    })
  }

  function findMedian(indicators: XIndicatorsHttp) {
    return indicators.indicators.find((indicator) => indicator.key === MEDIAN_KEY)
  }

  it('saves one competitor in the prompt format and reads the partial round', async () => {
    const saved = await saveCompetitor(recentPosts)

    expect(saved).toMatchObject({ status: 201, body: {} })

    const round = await readRound()

    expect(round.status).toBe(200)
    expect(round.body.savedCompetitorsCount).toBe(1)
    expect(round.body.expectedCompetitors.map(({ name }) => name)).toEqual(NAMES)
    expect(round.body.missing?.competitors.map(({ name, reason }) => ({ name, reason }))).toEqual([
      { name: 'Fireflies.ai', reason: 'not_saved' },
      { name: 'Otter.ai', reason: 'not_saved' },
    ])
    expect(round.body.missing?.creators).toBeTruthy()
    expect(round.body.missing?.category).toBeTruthy()
    expect(round.body.missing?.synthesis).toBeTruthy()

    const indicators = await readIndicators()

    expect(indicators.status).toBe(200)
    expect(indicators.body.roundId).toBe(roundId)
    expect(indicators.body.previousRoundId).toBeNull()
    expect(findMedian(indicators.body)).toMatchObject({ value: 60, sample: 3, previous: null })
  })

  it('keeps a strong post from five months ago without moving the median', async () => {
    await saveCompetitor(recentPosts)
    const before = findMedian((await readIndicators()).body)

    const resaved = await saveCompetitor([...recentPosts, oldStrongPost])

    expect(resaved.status).toBe(200)

    const competitor = await readCompetitor()

    expect(competitor.body.posts.find(({ url }) => url === OLD_STRONG_POST_URL)).toMatchObject({
      source: 'search',
      metrics: { likes: 1000 },
    })

    const indicators = await readIndicators()
    const rankedPost = indicators.body.posts.find(({ url }) => url === OLD_STRONG_POST_URL)

    expect(rankedPost).toMatchObject({
      competitor: 'tl;dv',
      interactions: 1000,
      quarter: 3,
      quarterRank: 1,
      amongStrongest: true,
    })
    expect(rankedPost?.multiple).toBeCloseTo(1000 / 60, 1)
    expect(findMedian(indicators.body)).toEqual(before)
  })

  function saveOldCollection() {
    app.database
      .prepare(
        'INSERT INTO x_round_competitors (id, round_id, normalized_name, name, data, saved_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run('tldv-old', roundId, 'tl;dv', 'tl;dv', oldPartialCollection, '2026-12-26T18:05:41.710Z')
  }

  function completeReputationAndPeople(old: XCompetitorHttp) {
    const filled = buildXFilledCompetitor(period)
    const [{ speaker, brandResponse }] = filled.mentions
    const eventId = 'launch'

    return {
      ...old,
      stages: { ...old.stages, reputation: 'done', people: 'done' },
      posts: old.posts.map((post) => ({ ...post, isReply: post.source === 'search' })),
      mentions: old.mentions.map((mention, index) => ({
        ...mention,
        speaker,
        brandResponse,
        eventId: index === 0 ? eventId : null,
      })),
      mentionSearches: old.mentionSearches.map((search) => ({
        ...search,
        purpose: 'brand',
        start: period.start,
        end: period.end,
        reachedLimit: false,
        outcome: 'found',
      })),
      brandReplySearch: {
        query: 'from:tldview filter:replies',
        start: period.start,
        end: period.end,
        status: 'done',
        resultsRead: 0,
        valid: 0,
        reachedLimit: false,
        outcome: 'confirmed_empty',
      },
      events: [
        {
          id: eventId,
          kind: 'launch',
          date: old.mentions[0].publishedAt,
          title: 'Lançamento citado nas menções',
          evidenceUrls: [old.mentions[0].url],
        },
      ],
      representatives: filled.representatives,
      representativeSearch: { queries: ['tl;dv founder'], profilesOpened: 3 },
    }
  }

  it('resumes an old collection by completing reputation and people without losing the posts', async () => {
    saveOldCollection()
    const old = (await readCompetitor()).body

    expect(old.stages).toMatchObject({ reputation: 'not_started', people: 'not_started' })

    const resumed = await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: competitorPath(),
      body: completeReputationAndPeople(old),
    })

    expect(resumed).toMatchObject({ status: 200, body: {} })

    const competitor = (await readCompetitor()).body

    expect(competitor.stages).toMatchObject({ reputation: 'done', people: 'done' })
    expect(competitor.posts).toEqual(
      old.posts.map((post) => ({ ...post, isReply: post.source === 'search' })),
    )
    expect(competitor.signals).toEqual(old.signals)
    expect(competitor.mentions.map(({ url }) => url)).toEqual(old.mentions.map(({ url }) => url))
    expect(competitor.mentions[0]).toMatchObject({
      speaker: { relation: 'customer' },
      brandResponse: { status: 'none_public' },
      eventId: 'launch',
    })
    expect(competitor.events.map(({ id }) => id)).toEqual(['launch'])
    expect(competitor.representatives.map(({ handle }) => handle)).toEqual(['raphael'])
    expect((await readRound()).body.savedCompetitorsCount).toBe(1)
  })

  it('replaces the competitor when it is saved again', async () => {
    await saveCompetitor([...recentPosts, oldStrongPost])

    const resaved = await saveCompetitor(recentPosts.slice(0, 1))

    expect(resaved).toMatchObject({ status: 200, body: {} })
    expect((await readRound()).body.savedCompetitorsCount).toBe(1)
    expect((await readCompetitor()).body.posts.map(({ url }) => url)).toEqual([recentPosts[0].url])
    expect((await readIndicators()).body.posts.map(({ url }) => url)).toEqual([recentPosts[0].url])
  })
})
