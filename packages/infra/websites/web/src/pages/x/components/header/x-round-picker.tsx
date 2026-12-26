import type { XRoundSummary } from '@/api/models/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_TOOL_LABELS } from '@/pages/x/utils/x-labels'
import { describeXRoundPosition, sortXRounds } from '@/pages/x/utils/x-round-state'

type XRoundPickerProps = {
  rounds: XRoundSummary[]
}

export function XRoundPicker({ rounds }: XRoundPickerProps) {
  const { summary } = useXRound()
  const { actions } = useXRoundId()

  return (
    <select
      aria-label="Rodada"
      className="max-w-full rounded-2 bg-card px-2 py-1 text-[12.5px] font-semibold shadow-1"
      value={summary.id}
      onChange={(event) => actions.setRoundId(event.target.value)}
    >
      {sortXRounds(rounds).map((round) => (
        <option key={round.id} value={round.id}>
          {describeXRoundPosition(rounds, round.id)} · {formatXDate(round.startedAt)} ·{' '}
          {X_TOOL_LABELS[round.tool]}
        </option>
      ))}
    </select>
  )
}
