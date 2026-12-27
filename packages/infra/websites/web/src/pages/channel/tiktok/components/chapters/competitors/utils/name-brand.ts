import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import { UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'

export function isUnconfirmedAccount({ profile }: BrandReading): boolean {
  return profile?.confirmation === TiktokAccountConfirmation.UNCONFIRMED
}

export function nameBrand(reading: BrandReading): string {
  return isUnconfirmedAccount(reading) ? `${reading.brand} (${UNCONFIRMED_ACCOUNT})` : reading.brand
}
