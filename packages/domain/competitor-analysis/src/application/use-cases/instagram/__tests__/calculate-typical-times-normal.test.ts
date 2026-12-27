import { describe, expect, it } from 'vitest'
import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import { calculateTypicalTimesNormal } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/calculate-typical-times-normal'

const brand = { competitorId: 'fathom', name: 'Fathom' }

function brandVideos(...values: (number | null)[]) {
  return values.map((timesNormal) => makeInstagramComparablePost({ brand, timesNormal }))
}

describe('calculateTypicalTimesNormal', () => {
  it('has no typical result with four comparable videos', () => {
    expect(calculateTypicalTimesNormal(brandVideos(1, 2, 3, 4, null))).toBeNull()
  })

  it('takes the median of five comparable videos', () => {
    expect(calculateTypicalTimesNormal(brandVideos(9, 1, 3, 2, 4))).toBe(3)
  })

  it('leaves out videos of accounts that are not brands', () => {
    const creator = makeInstagramComparablePost({ timesNormal: 50 })

    expect(calculateTypicalTimesNormal([...brandVideos(1, 2, 3, 4), creator])).toBeNull()
  })
})
