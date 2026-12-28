import type { XRoundSummary } from '@/api/models/x'
import { RoundSelect } from '@/layout/components/research/round-select'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { describeXRoundPosition, sortXRounds } from '@/pages/x/utils/x-round-state'

type XRoundPickerProps = {
  rounds: XRoundSummary[]
}

export function XRoundPicker({ rounds }: XRoundPickerProps) {
  const { summary } = useXRound()
  const { actions } = useXRoundId()
  const dates = rounds.map((round) => formatXDate(round.startedAt))

  function describeRound(round: XRoundSummary): string {
    const date = formatXDate(round.startedAt)
    const isDateRepeated = dates.indexOf(date) !== dates.lastIndexOf(date)
    return isDateRepeated
      ? `Rodada ${date} · ${describeXRoundPosition(rounds, round.id)}`
      : `Rodada ${date}`
  }

  return (
    <RoundSelect
      options={sortXRounds(rounds).map((round) => ({ id: round.id, label: describeRound(round) }))}
      selectedId={summary.id}
      onSelect={actions.setRoundId}
    />
  )
}
