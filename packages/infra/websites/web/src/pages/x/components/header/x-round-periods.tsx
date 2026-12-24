import type { XRoundSummary } from '@/api/models/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'

type XRoundPeriodsProps = {
  rounds: XRoundSummary[]
}

export function XRoundPeriods({ rounds }: XRoundPeriodsProps) {
  const { summary, indicators } = useXRound()
  const previousRound = rounds.find((round) => round.id === indicators?.previousRoundId)
  const { start, end } = summary.period

  return (
    <div className="mt-2 text-[13px] text-ink-2">
      <p>
        Melhores: {formatXDate(start)} a {formatXDate(end)}. Recentes: até 90 dias antes de cada
        leitura.
      </p>
      {!indicators && <p>Rodada anterior: {X_LOAD_FAILED}</p>}
      {indicators && previousRound && <p>Rodada anterior: {formatXDate(previousRound.startedAt)}</p>}
      {indicators && !previousRound && <p>Primeira coleta: ainda não há com o que comparar</p>}
    </div>
  )
}
