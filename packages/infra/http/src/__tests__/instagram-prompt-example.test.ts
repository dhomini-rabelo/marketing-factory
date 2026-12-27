import { describe, expect, it } from 'vitest'
import { readPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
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

  it('has only links that the domain does not read as a post', () => {
    const example = buildInstagramSessionExample({
      collectionStartedAt: '2026-01-02',
      session: 3,
      firstPage: 48,
    })

    const links = example.records.flatMap((record) => ('link' in record ? [record.link] : []))

    expect(links).toHaveLength(2)
    expect(links.map((link) => readPostCode(String(link)))).toEqual([null, null])
  })
})
