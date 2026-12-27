import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  InstagramTarget,
  makeFullPost,
  openInstagramTarget,
  readLibrary,
  readPost,
  resetInstagramData,
  sendComments,
  sendPost,
} from '@infra/http/__tests__/utils/instagram-client'

const CODE = 'DSaBcDeFgHi'

const comment = {
  number: 1,
  text: 'Which tool records the call?',
  kind: 'question',
  subject: 'recording',
  toolMentioned: 'Fathom',
}

const secondComment = {
  number: 2,
  text: 'So good',
  kind: 'praise',
  subject: null,
  toolMentioned: null,
}

const delivery = {
  readAt: '2026-12-26T15:00:00-03:00',
  comments: [comment],
}

const savedReading = {
  code: CODE,
  readAt: '2026-12-26T18:00:00.000Z',
  comments: [comment],
  notMeasured: {},
}

const notMeasured = {
  readAt: '2026-12-26T15:00:00-03:00',
  comments: null,
  notMeasured: { comments: 'comments closed' },
}

describe('instagram comments', () => {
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
    await sendPost(target, CODE, makeFullPost(CODE))
  })

  function countStoredReadings() {
    return app.database
      .prepare('SELECT COUNT(*) AS readings FROM instagram_comment_readings')
      .get()
  }

  function refuse(body: object, code = CODE) {
    return sendComments<ErrorBody>(target, code, body)
  }

  function readRefusedFields(body: ErrorBody) {
    return body.error.fields?.map((field) => field.field)
  }

  async function readCommentReading() {
    const post = await readPost(target, CODE)

    return post.body.commentReading
  }

  async function readListedPost() {
    const library = await readLibrary(target)

    return { post: library.body.posts[0], text: JSON.stringify(library.body) }
  }

  it('creates a reading with 201 and brings it in the post', async () => {
    const created = await sendComments(target, CODE, delivery)

    expect(created.status).toBe(201)
    expect(created.body).toEqual(savedReading)
    expect(await readCommentReading()).toEqual({
      readAt: savedReading.readAt,
      comments: [comment],
      readCount: 1,
      totalCount: 8115,
      notMeasured: {},
    })
  })

  it('brings no reading in a post whose comments were never delivered', async () => {
    expect(await readCommentReading()).toBeNull()
    expect((await readListedPost()).post.readCommentsCount).toBeNull()
  })

  it('completes with 200 a reading by the number of each comment', async () => {
    await sendComments(target, CODE, delivery)

    const response = await sendComments(target, CODE, {
      readAt: '2026-12-27T15:00:00-03:00',
      comments: [secondComment],
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ ...savedReading, comments: [comment, secondComment] })
    expect(countStoredReadings()).toEqual({ readings: 1 })
  })

  it('keeps the reason of comments not measured and completes them later', async () => {
    const created = await sendComments(target, CODE, notMeasured)
    const unmeasured = await readCommentReading()
    const unmeasuredCount = (await readListedPost()).post.readCommentsCount

    const completed = await sendComments(target, CODE, delivery)

    expect(created.status).toBe(201)
    expect(unmeasured).toEqual({
      readAt: savedReading.readAt,
      comments: null,
      readCount: null,
      totalCount: 8115,
      notMeasured: { comments: 'comments closed' },
    })
    expect(unmeasuredCount).toBeNull()
    expect(completed.status).toBe(200)
    expect(completed.body).toEqual(savedReading)
  })

  it('keeps an empty list as comments read and none found', async () => {
    await sendComments(target, CODE, { ...delivery, comments: [] })

    expect(await readCommentReading()).toMatchObject({ comments: [], readCount: 0 })
    expect((await readListedPost()).post.readCommentsCount).toBe(0)
  })

  it('brings in the library only the count of the read comments, without their text', async () => {
    await sendComments(target, CODE, { ...delivery, comments: [comment, secondComment] })

    const { post, text } = await readListedPost()

    expect(post.readCommentsCount).toBe(2)
    expect(post).not.toHaveProperty('commentReading')
    expect(text).not.toContain(comment.text)
    expect(text).not.toContain(secondComment.text)
  })

  it('answers 404 for a post that is not saved', async () => {
    const response = await refuse(delivery, 'unknown')

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('INSTAGRAM_POST_NOT_FOUND')
    expect(countStoredReadings()).toEqual({ readings: 0 })
  })

  it('answers 404 for the collection of another project', async () => {
    const other = await openInstagramTarget(app)

    const response = await sendComments<ErrorBody>(
      { ...target, projectId: other.projectId },
      CODE,
      delivery,
    )

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('INSTAGRAM_COLLECTION_NOT_FOUND')
    expect(countStoredReadings()).toEqual({ readings: 0 })
  })

  it('answers 409 when the text of a saved number changes', async () => {
    await sendComments(target, CODE, delivery)

    const response = await refuse({ ...delivery, comments: [{ ...comment, text: 'Other' }] })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('INSTAGRAM_PART_ALREADY_SAVED')
    expect(readRefusedFields(response.body)).toEqual(['comments.1.text'])
  })

  it.each(['text', 'subject', 'toolMentioned'])(
    'answers 400 for a %s that names a person',
    async (field) => {
      const response = await refuse({
        ...delivery,
        comments: [{ ...comment, [field]: '@maria' }],
      })

      expect(response.status).toBe(400)
      expect(response.body.error.fields).toEqual([
        expect.objectContaining({
          field: `comments[0].${field}`,
          code: 'PERSON_HANDLE_NOT_ALLOWED',
        }),
      ])
      expect(countStoredReadings()).toEqual({ readings: 0 })
    },
  )

  it('answers 400 for comments null without a reason', async () => {
    const response = await refuse({ readAt: delivery.readAt, comments: null })

    expect(response.status).toBe(400)
    expect(response.body.error.fields).toEqual([
      expect.objectContaining({ code: 'NOT_MEASURED_WITHOUT_REASON' }),
    ])
  })

  it.each([
    ['a kind out of the list', { ...delivery, comments: [{ ...comment, kind: 'insult' }] }],
    ['an author', { ...delivery, comments: [{ ...comment, author: 'maria' }] }],
    ['an unknown field', { ...delivery, author: 'maria' }],
    ['a number that is text', { ...delivery, comments: [{ ...comment, number: '1' }] }],
    ['a number below one', { ...delivery, comments: [{ ...comment, number: 0 }] }],
    ['a number that is not whole', { ...delivery, comments: [{ ...comment, number: 1.5 }] }],
    ['a subject that is a number', { ...delivery, comments: [{ ...comment, subject: 3 }] }],
    ['a text too long', { ...delivery, comments: [{ ...comment, text: 'a'.repeat(2201) }] }],
    ['a list that is missing', { readAt: delivery.readAt }],
    [
      'too many comments',
      {
        ...delivery,
        comments: Array.from({ length: 301 }, (_, index) => ({ ...comment, number: index + 1 })),
      },
    ],
    ['a reading date without time', { ...delivery, readAt: '2026-12-26' }],
  ])('answers 400 for %s', async (_name, body) => {
    const response = await refuse(body)

    expect(response.status).toBe(400)
    expect(countStoredReadings()).toEqual({ readings: 0 })
  })
})
