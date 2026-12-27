import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { useTiktokRoundData } from '@/layout/hooks/api/use-tiktok-round-data'
import { useTiktokRoundId } from '@/pages/channel/tiktok/hooks/use-tiktok-round-id'
import { selectTiktokRoundId } from '@/pages/channel/tiktok/utils/round-selection'

export function useOpenRound(projectId: string, rounds: TiktokRoundSummary[]) {
  const { state } = useTiktokRoundId()
  const hasRounds = rounds.length > 0
  const roundId = hasRounds ? selectTiktokRoundId(rounds, state.roundId) : ''
  const { data: round } = useTiktokRoundData({ projectId, roundId, enabled: hasRounds }).state

  return { state: { round } }
}
