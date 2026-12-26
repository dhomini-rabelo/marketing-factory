import type { TiktokValue } from '@/api/models/tiktok-round-data'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

const STARTS_WITH_SHARE = /^\d/

export function describeClickRange(clickRank: TiktokValue): TiktokValue {
  if (isMissing(clickRank) || !STARTS_WITH_SHARE.test(clickRank)) return clickRank

  return `entre os ${clickRank}`
}
