import { type XRoundSummary, XTool } from '@/api/models/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { countXMissingCollectDays } from '@/pages/x/utils/x-collect-time'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'

type XRoundPeriodsProps = {
  rounds: XRoundSummary[]
}

export function XRoundPeriods({ rounds }: XRoundPeriodsProps) {
  const { summary, indicators } = useXRound()
  const previousRound = rounds.find((round) => round.id === indicators?.previousRoundId)
  const missingDays =
    summary.tool === XTool.GROK_BOT ? countXMissingCollectDays(summary.missing) : 0

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-ink-2">
      {missingDays > 0 && (
        <p>
          {missingDays === 1 ? 'Falta até 1 dia' : `Faltam até ${missingDays} dias`} de coleta.
        </p>
      )}
      {!indicators && <p>Rodada anterior: {X_LOAD_FAILED}</p>}
      {indicators && previousRound && <p>Rodada anterior: {formatXDate(previousRound.startedAt)}</p>}
      {indicators && !previousRound && <p>Primeira coleta: ainda não há com o que comparar</p>}
      <p>Recentes: até 90 dias antes de cada leitura.</p>
    </div>
  )
}
