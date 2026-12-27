import { describe, expect, it } from 'vitest'
import { buildInstagramAnswer } from '@/pages/instagram/utils/__tests__/instagram-factory'
import { describeSample } from '@/pages/instagram/utils/summary-labels'

describe('describeSample', () => {
  it('counts distinct pages, not the facts taken from them', () => {
    const { sources } = buildInstagramAnswer()
    const [fact] = sources.facts
    const facts = [fact, { ...fact, id: 'fact-of-the-same-page' }]

    expect(describeSample({ ...sources, posts: [], facts })).toBe('1 página')
  })
})
