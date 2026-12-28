import { useParams } from 'react-router'
import type { XRoundSummary } from '@/api/models/x'
import { useXIndicatorsData } from '@/layout/hooks/api/use-x-indicators-data'
import { useXRoundData } from '@/layout/hooks/api/use-x-round-data'
import { XEmpty } from '@/pages/x/components/states/x-empty'
import { XError } from '@/pages/x/components/states/x-error'
import { XLoading } from '@/pages/x/components/states/x-loading'
import { XUnknownRound } from '@/pages/x/components/states/x-unknown-round'
import { XRoundView } from '@/pages/x/components/x-round-view'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'
import { selectXRound } from '@/pages/x/utils/x-round-state'

type XRoundContentProps = {
  rounds: XRoundSummary[]
}

export function XRoundContent({ rounds }: XRoundContentProps) {
  const { projectId = '' } = useParams()
  const { state } = useXRoundId()
  const summary = selectXRound(rounds, state.roundId)
  const roundInput = { projectId, roundId: summary?.id ?? '', enabled: summary !== null }
  const roundRequest = useXRoundData(roundInput)
  const indicatorsRequest = useXIndicatorsData(roundInput)
  const round = roundRequest.state.data

  function handleRetry() {
    roundRequest.actions.refetch()
    indicatorsRequest.actions.refetch()
  }

  if (roundRequest.state.isError) {
    return (
      <div className="mt-6">
        <XError onRetry={handleRetry} />
      </div>
    )
  }

  if (!summary) {
    return rounds.length ? <XUnknownRound /> : <XEmpty />
  }

  if (!round || indicatorsRequest.state.isLoading) {
    return (
      <div className="mt-4">
        <XLoading />
      </div>
    )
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
      <XRoundView rounds={rounds} />
    </XRoundContext.Provider>
  )
}
