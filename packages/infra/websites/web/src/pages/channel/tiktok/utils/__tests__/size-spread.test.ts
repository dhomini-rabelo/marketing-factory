import { describe, expect, it } from 'vitest'

import type { TiktokSizeEstimate } from '@/api/models/tiktok-round-data'
import { makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { describeSizeSpread } from '@/pages/channel/tiktok/utils/size-spread'

function makeSizes(projections: string[]): TiktokSizeEstimate[] {
  return projections.map((projection) => ({
    scope: 'meeting assistant',
    year: '2025',
    value: 'US$ 3,5 bi',
    projection,
    growth: '20% ao ano',
    evidence: makeTiktokWebEvidence(),
  }))
}

describe('describeSizeSpread', () => {
  it('gives the smallest, the largest and the difference, each with its year', () => {
    const sizes = makeSizes(['US$ 21,5 bi (2033)', 'US$ 72,17 bi (2034)', 'US$ 2,5 bi (2033)', 'US$ 5,06 bi (2031)'])

    expect(describeSizeSpread(sizes)).toBe(
      'As projeções vão de US$ 2,5 bi (2033) a US$ 72,17 bi (2034), uma diferença de US$ 69,67 bi',
    )
  })

  it.each([
    ['there is a single projection', ['US$ 21,5 bi (2033)']],
    ['there is none', []],
    ['one of them was not found', ['US$ 21,5 bi (2033)', 'US$ 5 bi (2031)', 'não achado nas páginas abertas']],
    ['the currencies differ', ['US$ 21,5 bi (2033)', 'R$ 5 bi (2031)']],
    ['the units differ', ['US$ 21,5 bi (2033)', 'US$ 500 mi (2031)']],
  ])('gives nothing when %s', (_, projections) => {
    expect(describeSizeSpread(makeSizes(projections))).toBeNull()
  })
})
