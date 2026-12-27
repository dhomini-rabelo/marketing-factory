import { useParams } from 'react-router'
import { useXIndicatorsData } from '@/layout/hooks/api/use-x-indicators-data'
import { useXRoundData } from '@/layout/hooks/api/use-x-round-data'
import { useXRoundsData } from '@/layout/hooks/api/use-x-rounds-data'
import { XEmpty } from '@/pages/x/components/states/x-empty'
import { XError } from '@/pages/x/components/states/x-error'
import { XLoading } from '@/pages/x/components/states/x-loading'
import { XUnknownRound } from '@/pages/x/components/states/x-unknown-round'
import { XRoundView } from '@/pages/x/components/x-round-view'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'
import { selectXRound } from '@/pages/x/utils/x-round-state'

export function XContent() {
  const { projectId = '' } = useParams()
  const { state } = useXRoundId()
  const roundsRequest = useXRoundsData({ projectId, enabled: true })
  const summary = selectXRound(roundsRequest.state.data ?? [], state.roundId)
  const roundInput = { projectId, roundId: summary?.id ?? '', enabled: summary !== null }
  const roundRequest = useXRoundData(roundInput)
  const indicatorsRequest = useXIndicatorsData(roundInput)
  const round = roundRequest.state.data

  function handleRetry() {
    roundsRequest.actions.refetch()

    if (summary) {
      roundRequest.actions.refetch()
      indicatorsRequest.actions.refetch()
    }
  }

  if (roundsRequest.state.isLoading) {
    return <XLoading />
  }

  if (roundsRequest.state.isError || roundRequest.state.isError) {
    return <XError onRetry={handleRetry} />
  }

  if (!summary) {
    return roundsRequest.state.data?.length ? <XUnknownRound /> : <XEmpty />
  }

  if (!round || indicatorsRequest.state.isLoading) {
    return <XLoading />
  }

  const value = {
    projectId,
    summary,
    round,
    indicators: indicatorsRequest.state.data,
    areIndicatorsFailed: indicatorsRequest.state.isError,
  }

  return (
    <XRoundContext.Provider value={value}>
      <XRoundView rounds={roundsRequest.state.data ?? []} />
    </XRoundContext.Provider>
  )
}
