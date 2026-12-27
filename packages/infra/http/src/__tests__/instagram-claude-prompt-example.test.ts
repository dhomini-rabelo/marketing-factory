import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { buildInstagramPost } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/build-instagram-post'
import { readPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
import { validateInstagramPost } from '@domain/competitor-analysis/application/validation/instagram-post'
import { instagramPostDeliverySchema } from '@infra/http/routes/instagram/post-delivery-schema'
import { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import {
  InstagramTarget,
  openInstagramTarget,
  resetInstagramData,
  sendComments,
  sendCreator,
  sendExternalPage,
  sendPost,
} from '@infra/http/__tests__/utils/instagram-client'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  buildInstagramAnswerExample,
  buildInstagramSummaryExample,
  buildInstagramUnansweredExample,
} from '../../../websites/web/src/layout/utils/prompts/instagram-answer-example'
import {
  buildInstagramClaudeSessionExample,
  buildInstagramPostExample,
} from '../../../websites/web/src/layout/utils/prompts/instagram-claude-example'
import { buildInstagramCommentsExample } from '../../../websites/web/src/layout/utils/prompts/instagram-comments-example'
import { buildInstagramCreatorExample } from '../../../websites/web/src/layout/utils/prompts/instagram-creator-example'
import { buildInstagramExternalPageExample } from '../../../websites/web/src/layout/utils/prompts/instagram-external-page-example'

describe('instagram claude prompt examples', () => {
  it('has a step 2 session accepted by the session route schema', () => {
    const example = buildInstagramClaudeSessionExample({
      collectionStartedAt: '2026-01-02',
      session: 2,
      firstPage: 9,
    })

    const block = instagramSessionBlockSchema.parse(example)

    expect(block.step).toBe(2)
    expect(block.records).toHaveLength(block.recordCount ?? -1)
    expect(block.end).toBe(true)
  })

  it('has a post accepted by the post route schema and by the domain rules', () => {
    const example = buildInstagramPostExample({ readDate: '2026-01-02' })

    const delivery = instagramPostDeliverySchema.parse(example)
    const code = 'CODE0000001'
    const post = buildInstagramPost({ collectionId: createID('collection'), code, delivery })

    expect(readPostCode(delivery.link)).toBeNull()
    expect(() =>
      validateInstagramPost({
        post,
        delivered: post,
        topics: (delivery.topics ?? []).map((topic) => ({
          ...topic,
          collectionId: post.collectionId,
          code,
        })),
        isCompetitorAccount: false,
      }),
    ).not.toThrow()
  })
})

describe('instagram claude prompt examples sent to the api', () => {
  const readDate = '2026-01-02'
  const code = 'CODE0000001'
  let app: TestApp
  let target: InstagramTarget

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
  })

  it('creates the post with its speech and then its comments', async () => {
    const link = `https://www.instagram.com/reel/${code}/`
    const post = await sendPost(target, code, { ...buildInstagramPostExample({ readDate }), link })
    const comments = await sendComments(target, code, buildInstagramCommentsExample({ readDate }))

    expect(post.status).toBe(201)
    expect(comments.status).toBe(201)
  })

  it('creates the creator', async () => {
    const example = buildInstagramCreatorExample({ readDate })

    const response = await sendCreator(target, 'criador_de_exemplo', example)

    expect(response.status).toBe(201)
  })

  it('creates the outside page', async () => {
    const example = buildInstagramExternalPageExample({ readDate })

    const response = await sendExternalPage(target, example)

    expect(response.status).toBe(201)
  })

  it('creates the two answers and then the summary', async () => {
    const codes = { postCode: code, otherPostCode: 'CODE0000002' }
    for (const postCode of [codes.postCode, codes.otherPostCode]) {
      const link = `https://www.instagram.com/reel/${postCode}/`
      await sendPost(target, postCode, { ...buildInstagramPostExample({ readDate }), link })
    }
    await sendExternalPage(target, buildInstagramExternalPageExample({ readDate }))
    const put = (path: string, body: unknown) =>
      sendJson({
        baseUrl: app.baseUrl,
        method: 'PUT',
        path: `/projects/${target.projectId}/channels/instagram/collections/${target.collectionId}${path}`,
        body,
      })

    const answered = await put('/answers/3.1', buildInstagramAnswerExample(codes))
    const unanswered = await put('/answers/3.2', buildInstagramUnansweredExample())
    const summary = await put('/summary', buildInstagramSummaryExample(codes))

    expect(answered).toMatchObject({ status: 201 })
    expect(unanswered).toMatchObject({ status: 201 })
    expect(summary).toMatchObject({ status: 201 })
  })
})
