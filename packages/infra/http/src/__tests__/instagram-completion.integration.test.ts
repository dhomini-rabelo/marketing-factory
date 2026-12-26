import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  makeFullPost,
  makeHashtagRecord,
  makeLinkRecord,
  makePage,
  makePostTopic,
  makeSessionBlock,
  openInstagramTarget,
  readCollectedLinks,
  readProgress,
  resetInstagramData,
  sendPost,
  sendSessionBlock,
} from '@infra/http/__tests__/utils/instagram-client'

const FIRST_CODE = 'DgFw8w-xrJD'
const SECOND_CODE = 'DY5X72kxE-4'
const PAGES_PER_SESSION = 30

const pagesOver = { part: 'hashtags', reason: 'limite de páginas atingido' }

function makeFullPages() {
  return Array.from({ length: PAGES_PER_SESSION }, (_, index) => makePage(index + 1))
}

describe('instagram collection completion', () => {
  let app: TestApp

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(() => {
    resetInstagramData(app)
  })

  it('completes a saved post and refuses to change what was already read', async () => {
    const target = await openInstagramTarget(app)
    const post = makeFullPost(FIRST_CODE)
    const firstPost = {
      ...post,
      facts: { ...post.facts, ending: null },
      notMeasured: { 'facts.ending': 'the video was not watched to the end' },
    }

    await sendPost(target, FIRST_CODE, firstPost)
    const completed = await sendPost(target, FIRST_CODE, {
      ...post,
      topics: [post.topics[0], makePostTopic({ topic: 'transcription' })],
    })
    const changed = await sendPost<ErrorBody>(target, FIRST_CODE, {
      ...post,
      readAt: '2026-12-27T10:00:00.000Z',
      account: 'another_account',
      facts: { ...post.facts, caption: 'Another caption', likes: 60000 },
    })
    const reread = await sendPost(target, FIRST_CODE, {
      ...post,
      readAt: '2026-12-27T10:00:00.000Z',
      facts: { ...post.facts, likes: 60000, comments: null },
    })

    expect(completed.status).toBe(200)
    expect(completed.body.facts.ending).toBe(post.facts.ending)
    expect(completed.body.notMeasured).toEqual({})
    expect(completed.body.topics.map((topic) => topic.topic)).toEqual([
      'ai-meeting-notes',
      'transcription',
    ])
    expect(changed.status).toBe(409)
    expect(changed.body.error.code).toBe('INSTAGRAM_PART_ALREADY_SAVED')
    expect(changed.body.error.fields?.map((field) => field.field)).toEqual([
      'account',
      'facts.caption',
    ])
    expect(reread.status).toBe(200)
    expect(reread.body.account).toBe(post.account)
    expect(reread.body.facts).toMatchObject({
      caption: post.facts.caption,
      likes: 60000,
      likesReadAt: '2026-12-27T10:00:00.000Z',
      comments: post.facts.comments,
      commentsReadAt: post.readAt,
    })
    expect(reread.body.readAt).toBe(post.readAt)
    expect(reread.body.topics).toHaveLength(2)
  })

  it('stays partial with the saved batches when the 120 pages run out', async () => {
    const target = await openInstagramTarget(app)
    const firstBatch = makeSessionBlock(1, {
      pages: makeFullPages(),
      records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
    })

    await sendSessionBlock(target, firstBatch)
    for (const session of [2, 3, 4]) {
      await sendSessionBlock(
        target,
        makeSessionBlock(session, { pages: makeFullPages(), missing: [pagesOver] }),
      )
    }
    const atLimit = await readProgress(target)
    const beyond = await sendSessionBlock(
      target,
      makeSessionBlock(5, {
        records: [makeLinkRecord(SECOND_CODE, { position: 2 })],
        missing: [pagesOver],
      }),
    )
    const overLimit = await readProgress(target)
    const links = await readCollectedLinks(target)

    expect(atLimit.body.status).toBe('partial')
    expect(atLimit.body.pages.grok).toEqual({ used: 120, limit: 120 })
    expect(atLimit.body.steps[0]).toEqual({
      step: 1,
      status: 'done',
      sessions: 4,
      missing: [pagesOver],
    })
    expect(beyond.status).toBe(201)
    expect(overLimit.body.pages.grok).toEqual({ used: 121, limit: 120 })
    expect(overLimit.body.status).toBe('partial')
    expect(overLimit.body.posts).toEqual({ total: 0, discarded: 0, partial: 0, awaitingRead: 2 })
    expect(links.body.links.map((link) => link.code)).toEqual([FIRST_CODE, SECOND_CODE])
  })

  it('stays partial with the saved batches when the reading stops in the middle', async () => {
    const target = await openInstagramTarget(app)
    const stopped = [{ part: 'marcações', reason: 'a leitura parou no meio' }]

    await sendSessionBlock(
      target,
      makeSessionBlock(1, {
        records: [makeHashtagRecord(), makeLinkRecord(FIRST_CODE)],
        missing: stopped,
      }),
    )
    await sendPost(target, FIRST_CODE, makeFullPost(FIRST_CODE))
    const progress = await readProgress(target)
    const links = await readCollectedLinks(target)

    expect(progress.body.status).toBe('partial')
    expect(progress.body.posts).toEqual({ total: 1, discarded: 0, partial: 0, awaitingRead: 0 })
    expect(progress.body.steps[0]).toEqual({
      step: 1,
      status: 'half',
      sessions: 1,
      missing: stopped,
    })
    expect(links.body.links.map((link) => link.code)).toEqual([FIRST_CODE])
    expect(links.body.hashtags).toHaveLength(1)
  })
})
