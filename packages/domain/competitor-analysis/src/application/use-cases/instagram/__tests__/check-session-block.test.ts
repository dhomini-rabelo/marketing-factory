import { describe, expect, it } from 'vitest'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { InstagramBlockMismatchError } from '@domain/competitor-analysis/application/errors/instagram-block-mismatch-error'
import { InstagramBlockTruncatedError } from '@domain/competitor-analysis/application/errors/instagram-block-truncated-error'
import { checkSessionBlock } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/check-session-block'
import type { InstagramSessionBlock } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/instagram-session-block'
import { InstagramHashtagStatus } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import { InstagramOpenedBy } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { InstagramRecordType } from '@domain/competitor-analysis/enterprise/entities/instagram-session'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

describe('checkSessionBlock', () => {
  const block = (overrides: Partial<InstagramSessionBlock> = {}): InstagramSessionBlock => ({
    collectionStartedAt: '2026-12-26',
    step: 1,
    session: 2,
    readAt: '2026-12-26T15:33:38-03:00',
    pages: [],
    records: [
      {
        type: InstagramRecordType.HASHTAG,
        tag: 'ainotetaker',
        topic: InstagramTopic.AI_MEETING_NOTES,
        status: InstagramHashtagStatus.APPROVED,
      },
    ],
    notMeasured: [],
    notice: null,
    missing: [],
    recordCount: 1,
    end: true,
    ...overrides,
  })

  const check = (
    overrides: Partial<InstagramSessionBlock> = {},
    collection = makeInstagramCollection({ openedBy: InstagramOpenedBy.GROK_LOGIN_READING }),
  ) => () =>
    checkSessionBlock({
      collection,
      step: overrides.step ?? 1,
      number: 2,
      block: block(overrides),
    })

  it('accepts a whole block of the collection, step and session of the path', () => {
    expect(check()).not.toThrow()
  })

  it.each([
    { name: 'declares more records than it brings', overrides: { recordCount: 3 }, declared: 3 },
    { name: 'has no record count', overrides: { recordCount: undefined }, declared: null },
    { name: 'has no end mark', overrides: { end: undefined }, declared: 1 },
  ])('refuses as truncated a block that $name', ({ overrides, declared }) => {
    expect(check(overrides)).toThrow(InstagramBlockTruncatedError)
    expect(check(overrides)).toThrow(expect.objectContaining({ declared, received: 1 }))
  })

  it.each([
    { name: 'another step', input: { step: 2 }, path: 1 },
    { name: 'another session', input: { session: 3 }, path: 1 },
    { name: 'another collection date', input: { collectionStartedAt: '2026-12-27' }, path: 1 },
  ])('refuses as swapped a block of $name', ({ input, path }) => {
    const swapped = () =>
      checkSessionBlock({
        collection: makeInstagramCollection({ openedBy: InstagramOpenedBy.GROK_LOGIN_READING }),
        step: path,
        number: 2,
        block: block(input),
      })

    expect(swapped).toThrow(InstagramBlockMismatchError)
  })

  describe('a collection opened by the external pages', () => {
    const external = (stepOneStartedAt: Date | null = null) =>
      makeInstagramCollection({ openedBy: InstagramOpenedBy.EXTERNAL_PAGES, stepOneStartedAt })

    it('accepts another date in the first block of the first step', () => {
      expect(check({ collectionStartedAt: '2026-12-28' }, external())).not.toThrow()
    })

    it('expects the date of the first block in the following ones', () => {
      const collection = external(new Date('2026-12-28'))

      expect(check({ collectionStartedAt: '2026-12-28' }, collection)).not.toThrow()
      expect(check({ collectionStartedAt: '2026-12-29' }, collection)).toThrow(
        InstagramBlockMismatchError,
      )
      expect(check({ collectionStartedAt: '2026-12-26' }, collection)).toThrow(
        InstagramBlockMismatchError,
      )
    })

    it('keeps the collection date for the second step', () => {
      const collection = external(new Date('2026-12-28'))

      expect(check({ step: 2 }, collection)).not.toThrow()
      expect(check({ step: 2, collectionStartedAt: '2026-12-28' }, collection)).toThrow(
        InstagramBlockMismatchError,
      )
    })
  })
})
