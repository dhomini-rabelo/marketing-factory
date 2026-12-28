import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useTiktokRoundData } from '@/layout/hooks/api/use-tiktok-round-data'
import { RoundError } from '@/pages/channel/tiktok/components/round/round-error'
import { RoundLoading } from '@/pages/channel/tiktok/components/round/round-loading'
import { RoundUnknown } from '@/pages/channel/tiktok/components/round/round-unknown'
import { TiktokRoundView } from '@/pages/channel/tiktok/components/round/tiktok-round-view'
import { TiktokRoundContext } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { useTiktokRoundId } from '@/pages/channel/tiktok/hooks/use-tiktok-round-id'
import { selectTiktokRoundId } from '@/pages/channel/tiktok/utils/round-selection'

const ROUND_NOT_FOUND_CODE = 'TIKTOK_ROUND_NOT_FOUND'

export function RoundContent({ rounds }: { rounds: TiktokRoundSummary[] }) {
  const { projectId = '' } = useParams()
  const { state } = useTiktokRoundId()
  const roundId = selectTiktokRoundId(rounds, state.roundId)
  const roundRequest = useTiktokRoundData({ projectId, roundId, enabled: true })
  const competitorsRequest = useCompetitorsData(projectId)
  const { data: round, error, isError } = roundRequest.state

  if (!round) {
    if (error instanceof ApiError && error.code === ROUND_NOT_FOUND_CODE) return <RoundUnknown />
    return isError ? (
      <RoundError message="Não foi possível carregar esta rodada." onRetry={() => roundRequest.actions.refetch()} />
    ) : (
      <RoundLoading />
    )
  }

  const value = {
    round,
    competitors: competitorsRequest.state.data?.competitors ?? [],
    hasCompetitorsError: competitorsRequest.state.isFetched && !competitorsRequest.state.data,
  }

  return (
    <TiktokRoundContext.Provider value={value}>
      <TiktokRoundView key={round.id} />
    </TiktokRoundContext.Provider>
  )
}
