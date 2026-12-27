import { useParams } from 'react-router'
import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { useTiktokRoundData } from '@/layout/hooks/api/use-tiktok-round-data'
import { useTiktokRoundId } from '@/pages/channel/tiktok/hooks/use-tiktok-round-id'
import { describeRoundNotice } from '@/pages/channel/tiktok/utils/round-notice'
import { selectTiktokRoundId } from '@/pages/channel/tiktok/utils/round-selection'

export function RoundNotice({ rounds }: { rounds: TiktokRoundSummary[] }) {
  const { projectId = '' } = useParams()
  const { state } = useTiktokRoundId()
  const roundId = selectTiktokRoundId(rounds, state.roundId)
  const selected = rounds.find((round) => round.id === roundId)
  const roundRequest = useTiktokRoundData({ projectId, roundId, enabled: selected !== undefined })

  return (
    <p className="min-w-0 flex-1 text-[12.5px] text-ink-2">
      {selected && describeRoundNotice(selected.status, roundRequest.state.data?.missingQueries.length)}
    </p>
  )
}
