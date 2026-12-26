import {
  keepLatestReading,
  keepReasonsOfEmptyFields,
  mergeMeasuredFields,
} from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import { describe, expect, it } from 'vitest'

type Fields = {
  caption: string | null
  likes: number | null
  hashtags: string[] | null
  speech: { startSeconds: number; text: string }[] | null
}

const stored: Fields = {
  caption: 'first caption',
  likes: null,
  hashtags: ['meetings'],
  speech: [{ startSeconds: 0, text: 'hello' }],
}

describe('mergeMeasuredFields', () => {
  it('should fill an empty field', () => {
    const merge = mergeMeasuredFields({ stored, incoming: { likes: 0 } })

    expect(merge).toEqual({ merged: { ...stored, likes: 0 }, conflictingFields: [] })
  })

  it('should keep what is stored when the same content, null or nothing arrives', () => {
    const merge = mergeMeasuredFields<Fields>({
      stored,
      incoming: {
        caption: null,
        hashtags: ['meetings'],
        speech: [{ text: 'hello', startSeconds: 0 }],
      },
    })

    expect(merge).toEqual({ merged: stored, conflictingFields: [] })
  })

  it('should list every field that arrives with a different value', () => {
    const merge = mergeMeasuredFields({
      stored,
      incoming: { caption: 'another caption', hashtags: [], likes: 3 },
    })

    expect(merge.conflictingFields).toEqual(['caption', 'hashtags'])
    expect(merge.merged.caption).toBe('first caption')
  })

  it('should compare dates by the instant', () => {
    const merge = mergeMeasuredFields({
      stored: { publishedAt: new Date('2026-12-26T12:00:00-03:00') },
      incoming: { publishedAt: new Date('2026-12-26T15:00:00Z') },
    })

    expect(merge.conflictingFields).toEqual([])
  })
})

describe('keepLatestReading', () => {
  const storedReading = { value: 100, readAt: new Date('2026-12-26T12:00:00Z') }

  it('should replace number and date with a later reading, even of the same number', () => {
    const incoming = { value: 100, readAt: new Date('2026-12-27T12:00:00Z') }

    expect(keepLatestReading(storedReading, incoming)).toBe(incoming)
  })

  it.each(['2026-12-26T09:00:00-03:00', '2026-12-25T12:00:00Z'])(
    'should keep the stored number when the reading is from %s',
    (readAt) => {
      const incoming = { value: 200, readAt: new Date(readAt) }

      expect(keepLatestReading(storedReading, incoming)).toBe(storedReading)
    },
  )

  it('should fill an empty number with a reading of any date', () => {
    const incoming = { value: 200, readAt: new Date('2026-01-01') }

    const emptyReading = { value: null, readAt: storedReading.readAt }

    expect(keepLatestReading<{ value: number | null; readAt: Date }>(emptyReading, incoming)).toBe(
      incoming,
    )
  })

  it.each([null, undefined])('should not erase the number nor the date with %s', (value) => {
    const incoming = { value: value as null, readAt: new Date('2027-01-01') }

    expect(keepLatestReading<{ value: number | null; readAt: Date }>(storedReading, incoming)).toBe(
      storedReading,
    )
  })
})

describe('keepReasonsOfEmptyFields', () => {
  it('should keep reasons only for fields that stay empty', () => {
    const reasons = keepReasonsOfEmptyFields({
      fields: { followers: 100, language: null },
      storedReasons: { language: 'not shown', followers: 'not shown' },
      incomingReasons: { followers: 'page unavailable', language: 'page unavailable' },
    })

    expect(reasons).toEqual({ language: 'page unavailable' })
  })
})
