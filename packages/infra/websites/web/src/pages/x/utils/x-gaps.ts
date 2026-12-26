import type { XRound } from '@/api/models/x'

export const X_GAPS_MIN_COMPANIES = 3

export function isXGapsClosed(round: XRound): boolean {
  return round.competitors.length < X_GAPS_MIN_COMPANIES
}
