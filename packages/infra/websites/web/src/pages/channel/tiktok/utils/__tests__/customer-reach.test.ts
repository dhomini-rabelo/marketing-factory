import { describe, expect, it } from 'vitest'

import {
  TiktokCustomerPointKind,
  TiktokMarket,
  type TiktokCustomerPoint,
} from '@/api/models/tiktok-round-data'
import { makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { countBrandsInQuotes } from '@/pages/channel/tiktok/utils/customer-reach'

const BRANDS = ['tl;dv', 'Fireflies.ai', 'Otter.ai', 'Fathom', 'MeetGeek', 'Tactiq']

function makePoint(products: string[]): TiktokCustomerPoint {
  return {
    kind: TiktokCustomerPointKind.COMPLAINT,
    market: TiktokMarket.BRAZIL,
    summary: 'the summary misses the next step',
    brandsSeen: 6,
    quotes: products.map((product) => ({ ...makeTiktokWebEvidence(), product })),
  }
}

describe('countBrandsInQuotes', () => {
  it('counts each brand once, matching the short product name in any case', () => {
    expect(countBrandsInQuotes(makePoint(['Otter', 'otter', 'Fireflies', 'tl;dv']), BRANDS)).toBe(3)
  })

  it('matches a brand whatever its punctuation and however long the product name is', () => {
    expect(countBrandsInQuotes(makePoint(['tldv', 'Otter.ai Business', 'Meet Geek']), BRANDS)).toBe(3)
  })

  it('leaves products outside the brand list out', () => {
    const point = makePoint(['Transkriptor (fora das 6)', 'várias ferramentas', ''])

    expect(countBrandsInQuotes(point, BRANDS)).toBe(0)
  })
})
