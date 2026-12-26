import type { XCompetitor } from '@/api/models/x'
import { formatXDate } from './format-x-date'

export function formatXRecentPeriod({ recent }: XCompetitor): string | null {
  const isCutShort = recent.reachedLimit || recent.wasInterrupted
  const first = isCutShort ? recent.oldestPostRead : recent.start

  return first && recent.end ? `de ${formatXDate(first)} a ${formatXDate(recent.end)}` : null
}
