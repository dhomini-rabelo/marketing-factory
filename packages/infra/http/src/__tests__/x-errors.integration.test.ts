import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { XIndicatorsHttp, XRoundHttp } from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  approveCompetitors,
  buildXCompetitorPath,
  buildXRoundsPath,
  clearXData,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'
import {
  buildXCategory,
  buildXCreators,
  buildXFilledCompetitor,
  buildXSynthesis,
} from '@infra/http/__tests__/utils/x-document-payloads'
import { buildXPostUrl, buildXRound } from '@infra/http/__tests__/utils/x-payloads'
import { saveXDocuments } from '@infra/http/__tests__/utils/x-save'

const UNKNOWN_POST_URL = buildXPostUrl('nobody', '1')

describe('x errors', () => {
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

  function send<Body = ErrorBody>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  function put(path: string, body: unknown) {
    return send('PUT', path, body)
  }

  async function readRound() {
    return (await send<XRoundHttp>('GET', round.path)).body
  }

  async function buildCompetitorDocument() {
    return buildXFilledCompetitor((await readRound()).period)
  }

  function listFields(body: ErrorBody) {
    return body.error.fields?.map(({ field, code }) => [field, code])
  }

  function toRefusal(response: { status: number; body: ErrorBody }) {
    return [response.status, response.body.error.code]
  }

  it('refuses evidence that does not exist and keeps the previous synthesis', async () => {
    await saveXDocuments(app.baseUrl, round.path)
    const { synthesis: saved } = await readRound()
    const { indicators } = (await send<XIndicatorsHttp>('GET', `${round.path}/indicators`)).body
    const emptyIndicator = indicators.find((indicator) => indicator.value === null)
    const document = buildXSynthesis()

    const refused = await put(`${round.path}/synthesis`, {
      ...document,
      conclusions: [
        {
          ...document.conclusions[0],
          evidence: [
            { kind: 'post', url: UNKNOWN_POST_URL },
            { kind: 'video', url: UNKNOWN_POST_URL },
            { kind: 'mention', url: UNKNOWN_POST_URL },
            { kind: 'signal', source: 'competitor', competitor: 'tl;dv', id: 'zz' },
            { kind: 'signal', source: 'competitor', competitor: 'Nobody', id: 's1' },
            { kind: 'indicator', key: 'competitor/nobody/medianInteractions' },
          ],
        },
      ],
      gaps: [
        {
          ...document.gaps[0],
          evidence: [
            { kind: 'signal', source: 'creators', id: 'zz' },
            { kind: 'indicator', key: emptyIndicator?.key },
          ],
        },
      ],
    })

    expect(emptyIndicator).toBeDefined()
    expect(toRefusal(refused)).toEqual([400, 'VALIDATION_ERROR'])
    expect(listFields(refused.body)).toEqual(
      [
        'conclusions[0].evidence[0].url',
        'conclusions[0].evidence[1].url',
        'conclusions[0].evidence[2].url',
        'conclusions[0].evidence[3].id',
        'conclusions[0].evidence[4].competitor',
        'conclusions[0].evidence[5].key',
        'gaps[0].evidence[0].id',
        'gaps[0].evidence[1].key',
      ].map((field) => [field, 'UNKNOWN_REFERENCE']),
    )
    expect(saved).not.toBeNull()
    expect((await readRound()).synthesis).toEqual(saved)
  })

  it('answers not found for a project, round or competitor that does not exist', async () => {
    const otherProjectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, otherProjectId)
    const otherRound = await openXRound(app.baseUrl, otherProjectId)
    const rounds = buildXRoundsPath(projectId)
    const document = await buildCompetitorDocument()

    const refusals = [
      await send('POST', buildXRoundsPath('unknown'), buildXRound()),
      await send('GET', buildXRoundsPath('unknown')),
      await send('GET', `${rounds}/unknown`),
      await send('GET', `${rounds}/${otherRound.id}`),
      await put(`${rounds}/${otherRound.id}/category`, buildXCategory()),
      await put(buildXCompetitorPath(round.path, 'Nobody'), document),
      await send('GET', buildXCompetitorPath(round.path, 'Nobody')),
      await send('GET', buildXCompetitorPath(round.path, 'tl;dv')),
    ]

    expect(refusals.map(toRefusal)).toEqual([
      [404, 'PROJECT_NOT_FOUND'],
      [404, 'PROJECT_NOT_FOUND'],
      [404, 'X_ROUND_NOT_FOUND'],
      [404, 'X_ROUND_NOT_FOUND'],
      [404, 'X_ROUND_NOT_FOUND'],
      [404, 'COMPETITOR_NOT_FOUND'],
      [404, 'COMPETITOR_NOT_FOUND'],
      [404, 'X_COMPETITOR_NOT_FOUND'],
    ])
  })

  it('does not open a round without an approved list of competitors', async () => {
    const unapprovedProjectId = await createProject(app.baseUrl)

    const refused = await send('POST', buildXRoundsPath(unapprovedProjectId), buildXRound())

    expect(toRefusal(refused)).toEqual([409, 'NO_ACTIVE_COMPETITORS'])
  })

  it('does not open a round when every competitor is marked as incorrect', async () => {
    const otherProjectId = await createProject(app.baseUrl)
    const competitors = await approveCompetitors(app.baseUrl, otherProjectId)

    for (const { id } of competitors) {
      await send('PATCH', `/projects/${otherProjectId}/competitors/${id}`, { incorrect: true })
    }

    const refused = await send('POST', buildXRoundsPath(otherProjectId), buildXRound())

    expect(toRefusal(refused)).toEqual([409, 'NO_ACTIVE_COMPETITORS'])
  })

  it('refuses a broken body, an empty body and an unknown include', async () => {
    const broken = await sendJson<ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `${round.path}/category`,
      rawBody: '{"status":',
    })
    const empty = await put(`${round.path}/category`, {})
    const include = await send('GET', `${round.path}?include=competitors,nothing`)

    expect(toRefusal(broken)).toEqual([400, 'INVALID_JSON'])
    expect(toRefusal(empty)).toEqual([400, 'VALIDATION_ERROR'])
    expect(listFields(empty.body)).toContainEqual(['searches', 'REQUIRED'])
    expect(listFields(empty.body)?.every(([, code]) => code === 'REQUIRED')).toBe(true)
    expect(toRefusal(include)).toEqual([400, 'VALIDATION_ERROR'])
    expect(listFields(include.body)).toEqual([['include', 'INVALID_OPTION']])
  })

  it('refuses a complete document with a missing search and keeps the previous one', async () => {
    await saveXDocuments(app.baseUrl, round.path)
    const saved = await readRound()
    const creators = buildXCreators()
    const category = buildXCategory()

    const shortCreators = await put(`${round.path}/creators`, {
      ...creators,
      searches: creators.searches.slice(0, 15),
    })
    const shortCategory = await put(`${round.path}/category`, {
      ...category,
      searches: category.searches.slice(0, 7),
    })

    expect(listFields(shortCreators.body)).toEqual([['status', 'INVALID_OPTION']])
    expect(listFields(shortCategory.body)).toEqual([['status', 'INVALID_OPTION']])
    expect(await readRound()).toEqual(saved)
  })

  it('refuses a category term quoting a post outside the document', async () => {
    const category = buildXCategory()

    const refused = await put(`${round.path}/category`, {
      ...category,
      terms: [{ ...category.terms[0], quoteUrls: ['https://x.com/i/status/1'] }],
    })

    expect(toRefusal(refused)).toEqual([400, 'VALIDATION_ERROR'])
    expect(listFields(refused.body)).toEqual([['terms[0].quoteUrls[0]', 'UNKNOWN_REFERENCE']])
    expect((await readRound()).category).toBeNull()
  })

  it('refuses a request older than thirty days', async () => {
    const category = buildXCategory()

    const refused = await put(`${round.path}/category`, {
      ...category,
      requests: [{ ...category.requests[0], publishedAt: '2026-11-01' }],
    })

    expect(toRefusal(refused)).toEqual([400, 'VALIDATION_ERROR'])
    expect(listFields(refused.body)).toEqual([['requests[0].publishedAt', 'INVALID_DATE']])
    expect((await readRound()).category).toBeNull()
  })

  it('returns every problem at once with its full path and message', async () => {
    const document = await buildCompetitorDocument()
    const [textPost, videoPost] = document.posts

    const refused = await put(buildXCompetitorPath(round.path, 'tl;dv'), {
      ...document,
      themes: [...document.themes, ...document.themes],
      posts: [
        { ...textPost, metrics: { ...textPost.metrics, likes: -1 } },
        { ...videoPost, url: 'https://example.com/post' },
        textPost,
      ],
    })

    expect(toRefusal(refused)).toEqual([400, 'VALIDATION_ERROR'])
    expect(listFields(refused.body)).toEqual(
      expect.arrayContaining([
        ['themes[1].name', 'DUPLICATED_NAME'],
        ['posts[0].metrics.likes', 'INVALID_NUMBER'],
        ['posts[1].url', 'INVALID_POST_URL'],
        ['posts[2].url', 'DUPLICATED_POST'],
      ]),
    )
    expect(refused.body.error.fields?.every(({ message }) => message.length > 0)).toBe(true)
    expect((await readRound()).savedCompetitorsCount).toBe(0)
  })

  it('refuses half an emoji in a topic or theme, so the indicators keep answering', async () => {
    const half = 'Privacy \ud83d'
    const document = await buildCompetitorDocument()
    const path = buildXCompetitorPath(round.path, 'tl;dv')

    const withTopic = await put(path, {
      ...document,
      signals: document.signals.map((signal) => ({ ...signal, topic: half })),
    })
    const withTheme = await put(path, {
      ...document,
      themes: [{ ...document.themes[0], name: half }],
      posts: document.posts.map((post) => ({ ...post, theme: half })),
    })
    const indicators = await send('GET', `${round.path}/indicators`)

    expect(listFields(withTopic.body)).toContainEqual(['signals[0].topic', 'INVALID_TEXT'])
    expect(listFields(withTheme.body)).toContainEqual(['themes[0].name', 'INVALID_TEXT'])
    expect(indicators.status).toBe(200)
  })
})
