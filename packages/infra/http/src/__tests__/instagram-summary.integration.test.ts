import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { InstagramSummaryHttp } from '@infra/http/presenters/instagram-summary-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  InstagramTarget,
  makeFullPost,
  openInstagramTarget,
  resetInstagramData,
  sendPost,
} from '@infra/http/__tests__/utils/instagram-client'

const CODE = 'DRab1cD2efG'

const sources = { posts: [CODE], facts: [], creators: [], profiles: [], comments: [] }

const answer = {
  state: 'answered',
  answers: [{ market: 'both', text: 'Short demos work' }],
  shortAnswer: null,
  certainty: { level: 'low', reason: 'Only one video was read' },
  sources,
  counts: [],
  patterns: [],
  visuals: [],
  unanswered: [],
}

const finding = {
  title: 'Demos lead',
  detail: 'Seen in 1 de 1 videos',
  postCodes: [CODE],
  counts: [{ id: 'demos', group: [CODE], total: [CODE] }],
}

const summary = {
  title: 'Show the product',
  paragraph: 'Demos are what the videos do',
  questionIds: ['1.2'],
  findings: [finding],
}

type SummaryBody = { summary: InstagramSummaryHttp | null }

describe('instagram summary', () => {
  let app: TestApp
  let target: InstagramTarget

  const collectionPath = () =>
    `/projects/${target.projectId}/channels/instagram/collections/${target.collectionId}`

  const save = <Body = SummaryBody>(body: object) =>
    sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `${collectionPath()}/summary`,
      body,
    })

  const read = () =>
    sendJson<SummaryBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `${collectionPath()}/summary`,
    })

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM instagram_summaries; DELETE FROM instagram_answers')
    resetInstagramData(app)
    target = await openInstagramTarget(app)
    await sendPost(target, CODE, makeFullPost(CODE))
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `${collectionPath()}/answers/1.2`,
      body: answer,
    })
  })

  it('reads null while the collection has no summary', async () => {
    const found = await read()

    expect(found.status).toBe(200)
    expect(found.body).toEqual({ summary: null })
  })

  it('saves the summary and reads it with the posts and counts of each finding', async () => {
    const created = await save(summary)
    const found = await read()

    expect(created.status).toBe(201)
    expect(found.body).toEqual(created.body)
    expect(found.body.summary).toEqual({
      updatedAt: expect.any(String),
      title: summary.title,
      paragraph: summary.paragraph,
      questionIds: ['1.2'],
      findings: [
        {
          title: finding.title,
          detail: finding.detail,
          posts: [
            {
              code: CODE,
              link: `https://www.instagram.com/reel/${CODE}/`,
              account: 'alex_prompter',
            },
          ],
          counts: [{ ...finding.counts[0], value: 1, of: 1 }],
        },
      ],
    })
  })

  it('replaces the whole summary', async () => {
    await save(summary)

    const replaced = await save({ ...summary, title: 'Another title', findings: [] })
    const found = await read()

    expect(replaced.status).toBe(200)
    expect(found.body.summary).toMatchObject({ title: 'Another title', findings: [] })
  })

  it.each([
    ['questionIds[0]', { questionIds: ['1.3'] }],
    ['findings[0].postCodes', { findings: [{ ...finding, detail: null, postCodes: [] }] }],
    ['findings[0].detail', { findings: [{ ...finding, detail: 'Seen in 3 de 5 videos' }] }],
    ['paragraph', { paragraph: 'Ask @someone about demos' }],
  ])('refuses the summary pointing at %s', async (field, overrides) => {
    const refused = await save<ErrorBody>({ ...summary, ...overrides })
    const found = await read()

    expect(refused.status).toBe(400)
    expect(refused.body.error.fields?.map((issue) => issue.field)).toContain(field)
    expect(found.body).toEqual({ summary: null })
  })
})
