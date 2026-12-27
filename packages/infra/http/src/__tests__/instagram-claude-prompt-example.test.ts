import { describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { buildInstagramPost } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/build-instagram-post'
import { readPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
import { validateInstagramPost } from '@domain/competitor-analysis/application/validation/instagram-post'
import { instagramPostDeliverySchema } from '@infra/http/routes/instagram/post-delivery-schema'
import { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import {
  buildInstagramClaudeSessionExample,
  buildInstagramPostExample,
} from '../../../websites/web/src/layout/utils/prompts/instagram-claude-example'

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
    const code = readPostCode(delivery.link)?.code ?? ''
    const post = buildInstagramPost({ collectionId: createID('collection'), code, delivery })

    expect(code).not.toBe('')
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
