import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { TiktokEvidenceWarning } from '@domain/competitor-analysis'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type {
  TiktokRoundHttp,
  TiktokRoundSummaryHttp,
} from '@infra/http/presenters/tiktok-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { changeBody } from '@infra/http/__tests__/utils/change-body'
import { buildTiktokRoundBody } from '@infra/http/__tests__/utils/tiktok-round-body'

const MEGABYTE = 1024 * 1024
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

type ExpectedRejection = [field: string, code: string, reason: string]

const TONE_PATH = ['content', 'ads', 0, 'sheet', 'tone']
const TONE_FIELD = 'content.ads[0].sheet.tone'
const TONE_OPTIONS = 'must be one of: informal, neutro, formal, não dá para saber, { other }'

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

describe('tiktok round routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM tiktok_rounds; DELETE FROM projects')

    projectId = await createProject()
  })

  async function createProject() {
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })

    return project.body.id
  }

  function createRound(body: unknown = buildTiktokRoundBody(), targetProjectId = projectId) {
    return sendJson<{ id: string } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds`,
      body,
    })
  }

  function replaceRound(roundId: string, body: unknown, targetProjectId = projectId) {
    return sendJson<{ id: string } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds/${roundId}`,
      body,
    })
  }

  function readRound(roundId: string, targetProjectId = projectId) {
    return sendJson<TiktokRoundHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds/${roundId}`,
    })
  }

  function listRounds(targetProjectId = projectId) {
    return sendJson<{ rounds: TiktokRoundSummaryHttp[] } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${targetProjectId}/channels/tiktok/rounds`,
    })
  }

  function expectRejectionAnswer(
    response: { status: number; body: ErrorBody },
    rejections: ExpectedRejection[],
  ) {
    expect(response.status).toBe(400)
    expect(response.body.error).toEqual({
      code: 'TIKTOK_ROUND_REJECTED',
      message: `Invalid fields: ${rejections.map(([field]) => field).join(', ')}`,
      fields: rejections.map(([field, code, reason]) => ({
        field,
        code,
        message: expect.stringContaining(`${field} ${reason}`),
      })),
    })
  }

  async function expectRejected(body: unknown, rejections: ExpectedRejection[]) {
    const refused = await createRound(body)
    const list = await listRounds()

    expectRejectionAnswer(refused, rejections)
    expect(list.body.rounds).toEqual([])
  }

  it('keeps the previous round whole and lists the newest one first', async () => {
    const firstBody = buildTiktokRoundBody({ collectedAt: '2026-12-01' })
    const first = await createRound(firstBody)
    const second = await createRound(buildTiktokRoundBody({ collectedAt: '2026-12-15' }))

    const list = await listRounds()
    const firstRead = await readRound(first.body.id)

    expect(first.status).toBe(201)
    expect(second.status).toBe(201)
    expect(list.body.rounds).toMatchObject([
      { id: second.body.id, collectedAt: '2026-12-15', status: 'complete', done: 33, total: 33 },
      { id: first.body.id, collectedAt: '2026-12-01', status: 'complete', done: 33, total: 33 },
    ])
    expect(firstRead.body.data).toEqual(firstBody)
  })

  it('records a partial round and completes it later keeping its identity', async () => {
    const complete = buildTiktokRoundBody()
    const created = await createRound(
      buildTiktokRoundBody({ queries: complete.queries.slice(0, 16) }),
    )

    const partial = await readRound(created.body.id)
    const replaced = await replaceRound(created.body.id, complete)
    const completed = await readRound(created.body.id)

    expect(partial.body.status).toBe('partial')
    expect(partial.body.missingQueries).toEqual(
      Array.from({ length: 17 }, (_, offset) => offset + 17),
    )
    expect(partial.body.blocks.map(({ done, total }) => `${done}/${total}`)).toEqual([
      '16/16',
      '0/7',
      '0/6',
      '0/4',
    ])
    expect(replaced.status).toBe(200)
    expect(completed.body).toMatchObject({
      id: created.body.id,
      createdAt: partial.body.createdAt,
      status: 'complete',
      missingQueries: [],
    })
  })

  it('answers not found for a project that does not exist', async () => {
    const responses = [
      await createRound(buildTiktokRoundBody(), UNKNOWN_ID),
      await listRounds(UNKNOWN_ID),
      await readRound(UNKNOWN_ID, UNKNOWN_ID),
      await replaceRound(UNKNOWN_ID, buildTiktokRoundBody(), UNKNOWN_ID),
    ]

    for (const response of responses) {
      expect(response.status).toBe(404)
      expect(response.body.error.code).toBe('PROJECT_NOT_FOUND')
    }
  })

  it('answers not found for an unknown round and for a round of another project', async () => {
    const otherProjectId = await createProject()
    const other = await createRound(buildTiktokRoundBody(), otherProjectId)

    const responses = [
      await readRound(UNKNOWN_ID),
      await replaceRound(UNKNOWN_ID, buildTiktokRoundBody()),
      await readRound(other.body.id),
      await replaceRound(other.body.id, buildTiktokRoundBody()),
    ]

    for (const response of responses) {
      expect(response.status).toBe(404)
      expect(response.body.error.code).toBe('TIKTOK_ROUND_NOT_FOUND')
    }
  })

  it('stores a full round larger than the general body limit', async () => {
    const body = buildTiktokRoundBody()
    body.creators.searchedWords = ['a'.repeat(2 * MEGABYTE)]

    const created = await createRound(body)
    const replaced = await replaceRound(created.body.id, body)

    expect(created.status).toBe(201)
    expect(replaced.status).toBe(200)
  })

  it('refuses a round above the document limit and says not to split it', async () => {
    const created = await createRound()
    const oversized = buildTiktokRoundBody()
    oversized.creators.searchedWords = ['a'.repeat(5 * MEGABYTE)]

    const refusals = [await createRound(oversized), await replaceRound(created.body.id, oversized)]
    const list = await listRounds()

    for (const refused of refusals) {
      expect([refused.status, refused.body.error.code]).toEqual([413, 'PAYLOAD_TOO_LARGE'])
      expect(refused.body.error.message).toContain('larger than 5 MB: nothing was saved')
      expect(refused.body.error.message).toContain('do not split it')
    }
    expect(list.body.rounds).toHaveLength(1)
  })

  it('lists no rounds for a project that has none', async () => {
    const list = await listRounds()

    expect(list.status).toBe(200)
    expect(list.body).toEqual({ rounds: [] })
  })

  it('refuses a tone outside the list naming the options and accepts the corrected body', async () => {
    await expectRejected(changeBody(TONE_PATH, 'sarcástico'), [
      [TONE_FIELD, 'INVALID_OPTION', TONE_OPTIONS],
    ])

    const corrected = await createRound(changeBody(TONE_PATH, 'formal'))

    expect(corrected.status).toBe(201)
  })

  it('accepts a listed value written as other', async () => {
    const created = await createRound(changeBody(TONE_PATH, { other: 'sarcástico' }))
    const read = await readRound(created.body.id)

    expect(created.status).toBe(201)
    expect(read.body.data.content.ads[0].sheet.tone).toEqual({ other: 'sarcástico' })
  })

  it('refuses an unknown field', async () => {
    await expectRejected(changeBody(['content', 'ads', 0, 'shares'], '10'), [
      ['content.ads[0].shares', 'UNKNOWN_FIELD', 'is not a field of this body, remove it'],
    ])
  })

  it('refuses a date that does not exist', async () => {
    await expectRejected(changeBody(['collectedAt'], '2026-02-30'), [
      ['collectedAt', 'INVALID_FORMAT', 'must be a real date in YYYY-MM-DD'],
    ])
  })

  it('returns two shape errors together', async () => {
    const body = changeBody(['collectedAt'], '2026-02-30')

    await expectRejected(changeBody(TONE_PATH, 'sarcástico', body), [
      ['collectedAt', 'INVALID_FORMAT', 'must be a real date in YYYY-MM-DD'],
      [TONE_FIELD, 'INVALID_OPTION', TONE_OPTIONS],
    ])
  })

  it('keeps the previous version when a replacement is refused', async () => {
    const body = buildTiktokRoundBody()
    const created = await createRound(body)

    const refused = await replaceRound(created.body.id, changeBody(TONE_PATH, 'sarcástico'))
    const read = await readRound(created.body.id)

    expectRejectionAnswer(refused, [[TONE_FIELD, 'INVALID_OPTION', TONE_OPTIONS]])
    expect(read.body.data).toEqual(body)
  })

  it.each([
    { support: 'a single evidence', evidenceCount: 1, warnings: [], sources: 1 },
    {
      support: 'two evidences seen only in search',
      evidenceCount: 2,
      warnings: [TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH],
      sources: 0,
    },
  ])('refuses a conclusion backed by $support', async ({ evidenceCount, warnings, sources }) => {
    const body = buildTiktokRoundBody()
    const [conclusion] = body.summary.conclusions

    conclusion.evidences = conclusion.evidences
      .slice(0, evidenceCount)
      .map((evidence) => ({ ...evidence, warnings }))

    await expectRejected(body, [
      [
        'summary.conclusions[0].evidences',
        'RULE_BROKEN',
        `has ${sources} supporting sources, use at least 2 different pages or queries`,
      ],
    ])
  })
})
