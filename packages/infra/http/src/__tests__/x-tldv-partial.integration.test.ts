import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { XCompetitorHttp } from '@infra/http/presenters/x-round-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  approveCompetitors,
  buildXCompetitorPath,
  clearXData,
  createProject,
  openXRound,
} from '@infra/http/__tests__/utils/x-api'

const NAME = 'tl;dv'

const storedDocument = readFileSync(
  new URL('./fixtures/x-tldv-partial.json', import.meta.url),
  'utf8',
)

describe('x partial collection saved in the old format', () => {
  let app: TestApp
  let competitorPath: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    clearXData(app)
    const projectId = await createProject(app.baseUrl)
    await approveCompetitors(app.baseUrl, projectId)
    const round = await openXRound(app.baseUrl, projectId)
    competitorPath = buildXCompetitorPath(round.path, NAME)
    app.database
      .prepare(
        'INSERT INTO x_round_competitors (id, round_id, normalized_name, name, data, saved_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run('tldv-old', round.id, NAME, NAME, storedDocument, '2026-12-26T18:05:41.710Z')
  })

  function readCompetitor() {
    return sendJson<XCompetitorHttp>({ baseUrl: app.baseUrl, method: 'GET', path: competitorPath })
  }

  it('reads it with the new fields empty', async () => {
    const { status, body } = await readCompetitor()

    expect(status).toBe(200)
    expect(body.status).toBe('partial')
    expect(body.stages.reputation).toBe('not_started')
    expect(body.brandReplySearch).toBeNull()
    expect(body.events).toEqual([])
    expect(body.mentions).toHaveLength(36)
    expect(body.signals).toHaveLength(28)
    for (const mention of body.mentions) {
      expect(mention).toMatchObject({
        speaker: null,
        switch: null,
        brandResponse: null,
        eventId: null,
      })
    }
    for (const search of body.mentionSearches) {
      expect(search).toMatchObject({
        purpose: null,
        start: null,
        end: null,
        reachedLimit: null,
        outcome: null,
      })
    }
    for (const signal of body.signals) {
      expect(signal.itemUrl).toBeNull()
    }
    for (const post of body.posts) {
      expect(post).toMatchObject({ isReply: null, replyTo: null })
    }
  })

  it('accepts the body it returned and keeps the same content', async () => {
    const first = await readCompetitor()

    const saved = await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: competitorPath,
      body: first.body,
    })
    const second = await readCompetitor()

    expect(saved.status).toBe(200)
    expect(second.body.mentions).toHaveLength(36)
    expect(second.body).toEqual(first.body)
  })
})
