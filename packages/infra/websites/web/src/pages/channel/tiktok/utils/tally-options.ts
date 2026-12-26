import type { TallyRow } from '@/pages/channel/tiktok/utils/tally-sheets'

export type TallyListOptions = {
  quotes?: number
  visibleRows?: number
  flagsSeenOnce?: boolean
  flagsTooFew?: boolean
  labels?: Record<string, string>
}

export function describeTallyFlag(row: TallyRow, options: TallyListOptions): string | undefined {
  if (options.flagsSeenOnce && row.isSeenOnce) return 'visto uma vez'
  if (options.flagsTooFew && row.isTooFewToCompare) return 'poucos para comparar'

  return undefined
}
