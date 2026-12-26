import { setTimeout } from 'node:timers/promises'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type {
  XCompetitorHttp,
  XIndicatorsHttp,
  XRoundHttp,
} from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  X_COMPETITOR_NAMES,
  approveCompetitors,
  buildXCompetitorPath,
  buildXRoundsPath,
  clearXData,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'
import {
  MEDIAN_KEY,
  MENTION_URL,
  VIDEO_POST_URL,
  buildXCategory,
  buildXCreators,
  buildXFilledCompetitor,
  buildXSynthesis,
  toStoredXDocument,
} from '@infra/http/__tests__/utils/x-document-payloads'
import { buildXPostUrl } from '@infra/http/__tests__/utils/x-payloads'
import { saveXCompetitors, saveXDocuments } from '@infra/http/__tests__/utils/x-save'

describe('x complete round', () => {
  let app: TestApp
  let projectId: string
  let round: { id: string; path: string }

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    clearXData(app)
    projectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, projectId)
    round = await openXRound(app.baseUrl, projectId)
  })

  function put(path: string, body: unknown) {
    return sendJson({ baseUrl: app.baseUrl, method: 'PUT', path, body })
  }

  function get<Body>(path: string) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method: 'GET', path })
  }

  async function readRound(roundPath = round.path) {
    return (await get<XRoundHttp>(roundPath)).body
  }

  async function readIndicators(roundPath = round.path) {
    return (await get<XIndicatorsHttp>(`${roundPath}/indicators`)).body
  }

  function saveCompetitors(roundPath = round.path) {
    return saveXCompetitors(app.baseUrl, roundPath)
  }

  function saveEverything(roundPath = round.path) {
    return saveXDocuments(app.baseUrl, roundPath)
  }

  it('keeps signals, mentions, representatives, links and video of a competitor', async () => {
    await saveCompetitors()

    const sent = toStoredXDocument(buildXFilledCompetitor((await readRound()).period))
    const competitor = await get<XCompetitorHttp>(buildXCompetitorPath(round.path, 'tl;dv'))

    expect(competitor.status).toBe(200)
    expect(competitor.body.signals).toEqual(sent.signals)
    expect(competitor.body.mentions).toEqual(sent.mentions)
    expect(competitor.body.representatives).toEqual(sent.representatives)
    expect(competitor.body.posts.find(({ url }) => url === VIDEO_POST_URL)).toMatchObject({
      links: sent.posts[1].links,
      video: sent.posts[1].video,
    })
    expect((await readRound()).signalTopics).toEqual([expect.anything()])
  })

  it('strips third party handles from mentions and keeps the expected ones', async () => {
    const { period } = await readRound()
    const document = buildXFilledCompetitor(period)

    await put(buildXCompetitorPath(round.path, 'tl;dv'), {
      ...document,
      mentions: [{ ...document.mentions[0], text: '@someone asked @tldview and @raphael' }],
    })

    const competitor = await get<XCompetitorHttp>(buildXCompetitorPath(round.path, 'tl;dv'))

    expect(competitor.body.mentions[0]).toMatchObject({
      url: 'https://x.com/i/status/700',
      text: '@… asked @tldview and @raphael',
    })
  })

  it('saves creators, category and synthesis and reads the complete round', async () => {
    const saved = await saveEverything()

    expect(saved.map(({ status, body }) => ({ status, body }))).toEqual(
      saved.map(() => ({ status: 201, body: {} })),
    )

    const complete = await readRound()

    expect(complete.status).toBe('complete')
    expect(complete.missing).toEqual({
      competitors: [],
      creators: null,
      category: null,
      synthesis: null,
    })
    expect(complete.staleSynthesis).toBe(false)
    expect(complete.savedCompetitorsCount).toBe(X_COMPETITOR_NAMES.length)
    expect(complete.competitors?.map(({ name }) => name)).toEqual(X_COMPETITOR_NAMES)
    expect(complete.creators).toMatchObject(toStoredXDocument(buildXCreators()))
    expect(complete.category).toMatchObject(toStoredXDocument(buildXCategory()))
    expect(complete.synthesis).toMatchObject(toStoredXDocument(buildXSynthesis()))

    const list = await get<{ rounds: { id: string; status: string }[] }>(
      buildXRoundsPath(projectId),
    )

    expect(list.body.rounds).toEqual([
      expect.objectContaining({ id: round.id, status: 'complete' }),
    ])
  })

  it('keeps events, reputation and people through the whole round', async () => {
    await saveCompetitors()
    const filled = buildXFilledCompetitor((await readRound()).period)
    const document = {
      ...filled,
      mentions: [
        {
          ...filled.mentions[0],
          eventId: 'launch',
          brandResponse: {
            status: 'replied',
            by: 'company',
            date: '2026-11-03',
            url: buildXPostUrl('tldview', '600'),
            text: 'Welcome aboard',
            textPt: 'Boas-vindas',
          },
        },
      ],
      brandReplySearch: {
        ...filled.brandReplySearch,
        resultsRead: 4,
        valid: 1,
        outcome: 'found',
      },
      events: [
        {
          id: 'launch',
          kind: 'launch',
          date: '2026-11-02',
          title: 'Lançamento do resumo automático',
          evidenceUrls: [VIDEO_POST_URL, MENTION_URL],
        },
      ],
    }
    const path = buildXCompetitorPath(round.path, 'tl;dv')

    expect((await put(path, document)).status).toBe(200)
    await put(`${round.path}/creators`, buildXCreators())
    await put(`${round.path}/category`, buildXCategory())
    await put(`${round.path}/synthesis`, buildXSynthesis())

    const sent = toStoredXDocument(document)
    const competitor = (await get<XCompetitorHttp>(path)).body

    expect(competitor.stages).toMatchObject({ reputation: 'done', people: 'done' })
    expect(competitor.events).toEqual(sent.events)
    expect(competitor.mentions).toEqual(sent.mentions)
    expect(competitor.brandReplySearch).toEqual(sent.brandReplySearch)
    expect(competitor.representatives).toEqual(sent.representatives)
    expect(await readRound()).toMatchObject({ status: 'complete', staleSynthesis: false })
  })

  it('answers 200 when creators, category and synthesis are saved again', async () => {
    await saveEverything()

    const resaved = [
      await put(`${round.path}/creators`, buildXCreators()),
      await put(`${round.path}/category`, buildXCategory()),
      await put(`${round.path}/synthesis`, buildXSynthesis()),
    ]

    expect(resaved.map(({ status, body }) => ({ status, body }))).toEqual(
      resaved.map(() => ({ status: 200, body: {} })),
    )
  })

  it('returns only the included sections', async () => {
    await saveEverything()

    const partial = await readRound(`${round.path}?include=creators,synthesis`)

    expect(partial.creators).toBeTruthy()
    expect(partial.synthesis).toBeTruthy()
    expect(partial).not.toHaveProperty('competitors')
    expect(partial).not.toHaveProperty('category')
  })

  it('marks the synthesis as stale when a reading is saved after it', async () => {
    await saveEverything()
    await setTimeout(20)

    await put(`${round.path}/category`, buildXCategory())

    expect((await readRound()).staleSynthesis).toBe(true)
  })

  it('compares a second round with the previous one without sharing documents', async () => {
    await saveEverything()
    const second = await openXRound(app.baseUrl, projectId, '2026-12-28T09:00:00-03:00')

    const empty = await readRound(second.path)

    expect(empty).toMatchObject({
      status: 'partial',
      savedCompetitorsCount: 0,
      creators: null,
      category: null,
      synthesis: null,
    })

    await saveCompetitors(second.path)

    const indicators = await readIndicators(second.path)
    const median = indicators.indicators.find(({ key }) => key === MEDIAN_KEY)

    expect(indicators.previousRoundId).toBe(round.id)
    expect(median?.value).not.toBeNull()
    expect(median?.previous).toBe(median?.value)
    expect((await readIndicators()).previousRoundId).toBeNull()
  })
})
