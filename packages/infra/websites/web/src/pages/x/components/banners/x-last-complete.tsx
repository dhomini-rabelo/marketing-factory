import type { XRoundSummary } from '@/api/models/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { findXLastCompleteRound } from '@/pages/x/utils/x-round-state'

type XLastCompleteProps = {
  rounds: XRoundSummary[]
}

export function XLastComplete({ rounds }: XLastCompleteProps) {
  const { summary } = useXRound()
  const { actions } = useXRoundId()
  const lastComplete = findXLastCompleteRound(rounds, summary)

  if (!lastComplete) {
    return null
  }

  return (
    <button
      type="button"
      className="justify-self-start text-[13px] font-semibold text-brand underline"
      onClick={() => actions.setRoundId(lastComplete.id)}
    >
      Ver a última completa, de {formatXDate(lastComplete.startedAt)}
    </button>
  )
}
