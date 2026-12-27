import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  INSTAGRAM_COMPETITOR_HANDLE,
  InstagramTarget,
  makeCompetitorProfileRecord,
  makeFullPost,
  makeHashtagRecord,
  makeLinkRecord,
  makePostTopic,
  makeSessionBlock,
  openInstagramTarget,
  readLibrary,
  readPost,
  resetInstagramData,
  sendPost,
  sendSessionBlock,
} from '@infra/http/__tests__/utils/instagram-client'
import type { InstagramPostHttp } from '@infra/http/presenters/instagram-post-presenter'

const CODE = 'DgFw8w-xrJD'

const speech = [{ startSeconds: 0, endSeconds: 3.2, text: 'Stop taking notes' }]

describe('instagram refusals', () => {
  let app: TestApp
  let target: InstagramTarget

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    resetInstagramData(app)
    target = await openInstagramTarget(app)
  })

  async function saveCompetitorProfile() {
    const record = await makeCompetitorProfileRecord(target)

    await sendSessionBlock(target, makeSessionBlock(1, { records: [record] }))
  }

  function countStoredRows() {
    return app.database
      .prepare(
        `SELECT (SELECT COUNT(*) FROM instagram_posts) AS posts,
                (SELECT COUNT(*) FROM instagram_post_topics) AS topics`,
      )
      .get()
  }

  function countStoredSessionRows() {
    return app.database
      .prepare(
        `SELECT (SELECT COUNT(*) FROM instagram_sessions) AS sessions,
                (SELECT COUNT(*) FROM instagram_session_pages) AS pages,
                (SELECT COUNT(*) FROM instagram_hashtags) AS hashtags,
                (SELECT COUNT(*) FROM instagram_profiles) AS profiles,
                (SELECT COUNT(*) FROM instagram_links) AS links`,
      )
      .get()
  }

  function readRefusedFields(body: ErrorBody) {
    return body.error.fields?.map((field) => field.field)
  }

  it.each([
    ['videoFile', { videoFile: 'video.mp4' }],
    ['videoUrl', { videoUrl: 'https://cdn.example/video.mp4' }],
    ['facts.videoUrl', { facts: { videoUrl: 'https://cdn.example/video.mp4' } }],
    ['facts.coverImage', { facts: { coverImage: 'https://cdn.example/cover.jpg' } }],
    ['followersReadAt', { followersReadAt: '2026-12-26T16:10:00.000Z' }],
    ['facts.publicPageViewsReadAt', { facts: { publicPageViewsReadAt: '2026-12-26' } }],
    ['likesReadAt', { likesReadAt: '2026-12-26T16:10:00.000Z' }],
    ['commentsReadAt', { commentsReadAt: '2026-12-26T16:10:00.000Z' }],
  ])('refuses the unknown field %s and saves nothing', async (field, overrides) => {
    const refused = await sendPost<ErrorBody>(target, CODE, makeFullPost(CODE, overrides))

    expect(refused.status).toBe(400)
    expect(refused.body.error.code).toBe('VALIDATION_ERROR')
    expect(readRefusedFields(refused.body)).toContain(field)
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it('keeps the speech of a creator and gives it back in the post detail only', async () => {
    await saveCompetitorProfile()
    const post = makeFullPost(CODE)

    const saved = await sendPost(target, CODE, {
      ...post,
      facts: { ...post.facts, speech },
    })
    const detail = await readPost(target, CODE)
    const library = await readLibrary(target)

    expect(saved.status).toBe(201)
    expect(detail.body.facts.speech).toEqual(speech)
    expect(library.body.posts[0]?.facts).not.toHaveProperty('speech')
  })

  it('keeps the tone, humor and kind of the video and gives them back in the detail', async () => {
    const post = makeFullPost(CODE)
    const classification = { tone: 'humor', usesHumor: true, videoKind: 'talking-head' }

    const saved = await sendPost(target, CODE, {
      ...post,
      claudeReading: { ...post.claudeReading, ...classification },
    })
    const detail = await readPost(target, CODE)

    expect(saved.status).toBe(201)
    expect(detail.body.claudeReading).toMatchObject(classification)
  })

  it.each([
    { field: 'tone', value: null },
    { field: 'videoKind', value: 'vlog' },
  ])('refuses $value as $field of the video and saves nothing', async ({ field, value }) => {
    const post = makeFullPost(CODE)

    const refused = await sendPost<ErrorBody>(target, CODE, {
      ...post,
      claudeReading: { ...post.claudeReading, [field]: value },
    })

    expect(refused.status).toBe(400)
    expect(readRefusedFields(refused.body)).toEqual([`claudeReading.${field}`])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  const comparisonFields = {
    productMoment: 'only-at-end',
    whoAppears: 'hands-only',
    speechOrText: 'screen-text',
    endingType: 'free-trial',
    narrowSubjects: ['notes for sales calls'],
  }

  function makePostReadAs(claudeReading: Record<string, unknown>) {
    const post = makeFullPost(CODE)

    return { ...post, claudeReading: { ...post.claudeReading, ...claudeReading } }
  }

  it('completes with 200 the comparison fields of an older post', async () => {
    const fields = Object.keys(comparisonFields)
    await sendPost(target, CODE, {
      ...makePostReadAs(Object.fromEntries(fields.map((field) => [field, null]))),
      notMeasured: Object.fromEntries(
        fields.map((field) => [`claudeReading.${field}`, 'não classificado nesta leitura']),
      ),
    })

    const completed = await sendPost(target, CODE, makePostReadAs(comparisonFields))
    const detail = await readPost(target, CODE)

    expect(completed.status).toBe(200)
    expect(detail.body.claudeReading).toMatchObject(comparisonFields)
    expect(detail.body.notMeasured).toEqual({})
  })

  it('refuses with 409 another value for a saved comparison field', async () => {
    await sendPost(target, CODE, makePostReadAs(comparisonFields))

    const refused = await sendPost<ErrorBody>(
      target,
      CODE,
      makePostReadAs({ ...comparisonFields, productMoment: 'before-end' }),
    )

    expect(refused.status).toBe(409)
    expect(readRefusedFields(refused.body)).toEqual(['claudeReading.productMoment'])
  })

  it.each(Object.keys(comparisonFields))(
    'refuses an empty %s without reason and saves nothing',
    async (field) => {
      const refused = await sendPost<ErrorBody>(target, CODE, makePostReadAs({ [field]: null }))

      expect(refused.status).toBe(400)
      expect(refused.body.error.fields).toMatchObject([
        { field: `claudeReading.${field}`, code: 'NOT_MEASURED_WITHOUT_REASON' },
      ])
      expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
    },
  )

  it('refuses an opening type outside the list and saves nothing', async () => {
    const refused = await sendPost<ErrorBody>(
      target,
      CODE,
      makePostReadAs({ openingType: 'problema' }),
    )

    expect(refused.status).toBe(400)
    expect(readRefusedFields(refused.body)).toEqual(['claudeReading.openingType'])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it.each([true, false])(
    'keeps %s as the word comment request and gives it back in the detail and the library',
    async (asksForWordComment) => {
      const post = makeFullPost(CODE)

      const saved = await sendPost(target, CODE, {
        ...post,
        facts: { ...post.facts, asksForWordComment },
      })
      const detail = await readPost(target, CODE)
      const library = await readLibrary(target)

      expect(saved.status).toBe(201)
      expect(detail.body.facts.asksForWordComment).toBe(asksForWordComment)
      expect(library.body.posts[0]?.facts.asksForWordComment).toBe(asksForWordComment)
    },
  )

  it('refuses an empty word comment request without reason and saves nothing', async () => {
    const post = makeFullPost(CODE)

    const refused = await sendPost<ErrorBody>(target, CODE, {
      ...post,
      facts: { ...post.facts, asksForWordComment: null },
    })

    expect(refused.status).toBe(400)
    expect(refused.body.error.fields).toMatchObject([
      { field: 'facts.asksForWordComment', code: 'NOT_MEASURED_WITHOUT_REASON' },
    ])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it('refuses a word comment request that is not a boolean', async () => {
    const post = makeFullPost(CODE)

    const refused = await sendPost<ErrorBody>(target, CODE, {
      ...post,
      facts: { ...post.facts, asksForWordComment: 'yes' },
    })

    expect(refused.status).toBe(400)
    expect(readRefusedFields(refused.body)).toContain('facts.asksForWordComment')
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it('refuses an empty speech of a creator without reason and saves nothing', async () => {
    const post = makeFullPost(CODE)

    const refused = await sendPost<ErrorBody>(target, CODE, {
      ...post,
      facts: { ...post.facts, speech: null },
    })

    expect(refused.status).toBe(400)
    expect(refused.body.error.fields).toMatchObject([
      { field: 'facts.speech', code: 'NOT_MEASURED_WITHOUT_REASON' },
    ])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it('keeps the speech of a competitor account, even without a topic', async () => {
    await saveCompetitorProfile()
    const post = makeFullPost(CODE, {
      account: INSTAGRAM_COMPETITOR_HANDLE,
      accountType: 'brand',
      topics: [],
    })

    const saved = await sendPost(target, CODE, {
      ...post,
      facts: { ...post.facts, speech },
    })

    expect(saved.status).toBe(201)
    expect(saved.body.facts.speech).toEqual(speech)
    expect(saved.body.topics).toEqual([])
  })

  it.each([
    ['null', null],
    ['missing', undefined],
    ['a text', 'yes'],
  ])('refuses a topic whose confirmation is %s and saves nothing', async (_label, confirmed) => {
    const refused = await sendPost<ErrorBody>(
      target,
      CODE,
      makeFullPost(CODE, { topics: [makePostTopic({ confirmed })] }),
    )

    expect(refused.status).toBe(400)
    expect(readRefusedFields(refused.body)).toEqual(['topics[0].confirmed'])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it.each([
    [
      'a reason for a field that is not measured',
      { notMeasured: { 'facts.folowers': 'hidden' } },
      'notMeasured.facts.folowers',
    ],
    [
      'the same topic twice',
      { topics: [makePostTopic(), makePostTopic({ confirmed: false })] },
      'topics[1].topic',
    ],
    ['a topic reason of spaces', { topics: [makePostTopic({ reason: '   ' })] }, 'topics[0].reason'],
  ])('refuses %s and saves nothing', async (_label, overrides, field) => {
    const refused = await sendPost<ErrorBody>(target, CODE, makeFullPost(CODE, overrides))

    expect(refused.status).toBe(400)
    expect(readRefusedFields(refused.body)).toEqual([field])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it.each([
    ['records[0].postCount', { ...makeHashtagRecord(), postCount: 1200 }],
    ['records[0].bio', { type: 'profile', handle: INSTAGRAM_COMPETITOR_HANDLE, bio: 'AI notes' }],
    ['records[0].videoUrl', makeLinkRecord(CODE, { videoUrl: 'https://cdn.example/video.mp4' })],
    ['records[0].openedVideo.speech', makeLinkRecord(CODE, { openedVideo: { speech } })],
  ])(
    'refuses a session block with the unknown field %s and saves nothing',
    async (field, record) => {
      const refused = await sendSessionBlock<ErrorBody>(
        target,
        makeSessionBlock(1, { records: [record] }),
      )

      expect(refused.status).toBe(400)
      expect(refused.body.error.code).toBe('VALIDATION_ERROR')
      expect(readRefusedFields(refused.body)).toEqual([field])
      expect(countStoredSessionRows()).toEqual({
        sessions: 0,
        pages: 0,
        hashtags: 0,
        profiles: 0,
        links: 0,
      })
    },
  )

  it('refuses a link of another post', async () => {
    const refused = await sendPost<ErrorBody>(target, CODE, makeFullPost('DY5X72kxE-4'))

    expect(refused.status).toBe(400)
    expect(readRefusedFields(refused.body)).toEqual(['link'])
    expect(countStoredRows()).toEqual({ posts: 0, topics: 0 })
  })

  it('answers 404 for a collection that does not exist', async () => {
    const refused = await sendPost<InstagramPostHttp>(
      { ...target, collectionId: 'missing' },
      CODE,
      makeFullPost(CODE),
    )

    expect(refused.status).toBe(404)
  })
})
