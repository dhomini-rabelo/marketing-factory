import type { TiktokRoundSummary } from '@/api/models/tiktok'
import type { RoundOption } from '@/layout/components/research/round-select'
import { formatCalendarDay } from '@/pages/project/utils/format-date'

export function buildTiktokRoundOptions(rounds: TiktokRoundSummary[]): RoundOption[] {
  return rounds.map((round) => ({ id: round.id, label: `Rodada ${formatCalendarDay(round.collectedAt)}` }))
}
