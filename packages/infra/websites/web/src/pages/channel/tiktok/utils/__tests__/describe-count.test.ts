import { describe, expect, it } from 'vitest'

import { describeCount, pluralize } from '@/pages/channel/tiktok/utils/describe-count'

const row = { label: 'agenda', items: [], isSeenOnce: false, isTooFewToCompare: false }

describe('count descriptions', () => {
  it('uses the singular only for one', () => {
    expect(pluralize(1, 'anúncio')).toBe('1 anúncio')
    expect(pluralize(0, 'vídeo')).toBe('0 vídeos')
    expect(pluralize(2, 'anúncio')).toBe('2 anúncios')
  })

  it('always says how many are ads and how many are videos', () => {
    expect(describeCount({ ...row, count: 9, adCount: 6, videoCount: 3 }, 20)).toBe('9 de 20 (6 anúncios, 3 vídeos)')
    expect(describeCount({ ...row, count: 1, adCount: 1, videoCount: 0 }, 1)).toBe('1 de 1 (1 anúncio, 0 vídeos)')
  })
})
