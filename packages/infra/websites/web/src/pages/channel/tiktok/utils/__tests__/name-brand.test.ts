import { describe, expect, it } from 'vitest'

import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import { isUnconfirmedAccount, nameBrand } from '@/pages/channel/tiktok/utils/name-brand'

function readingOf(confirmation: TiktokAccountConfirmation | null): BrandReading {
  const profile = confirmation === null ? null : { confirmation }

  return { brand: 'Otter.ai', profile } as BrandReading
}

describe('nameBrand', () => {
  it('warns that the account of the brand is not confirmed', () => {
    const reading = readingOf(TiktokAccountConfirmation.UNCONFIRMED)

    expect(isUnconfirmedAccount(reading)).toBe(true)
    expect(nameBrand(reading)).toBe('Otter.ai (conta não confirmada)')
  })

  it('keeps only the name when the brand has no profile', () => {
    expect(nameBrand(readingOf(null))).toBe('Otter.ai')
  })
})
