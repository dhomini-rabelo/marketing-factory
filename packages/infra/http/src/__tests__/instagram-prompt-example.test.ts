import { describe, expect, it } from 'vitest'
import { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import { buildInstagramSessionExample } from '../../../websites/web/src/layout/utils/prompts/instagram-session-example'

describe('instagram prompt example', () => {
  it('is accepted by the session route schema', () => {
    const example = buildInstagramSessionExample({
      collectionStartedAt: '2026-01-02',
      session: 3,
      firstPage: 48,
    })

    const block = instagramSessionBlockSchema.parse(example)

    expect(block.records).toHaveLength(example.recordCount)
    expect(block.recordCount).toBe(example.recordCount)
    expect(block.end).toBe(true)
  })
})
