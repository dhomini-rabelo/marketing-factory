import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { formatCalendarDay } from '@/pages/project/utils/format-date'

type RoundStatusProps = {
  rounds: TiktokRoundSummary[] | undefined
  onRetry: () => void
}

export function RoundStatus({ rounds, onRetry }: RoundStatusProps) {
  if (!rounds) {
    return (
      <>
        <span className="text-ink-3">não foi possível ver as rodadas</span>
        <button type="button" className="font-semibold text-brand hover:underline" onClick={onRetry}>
          Tentar de novo
        </button>
      </>
    )
  }

  const [latest] = rounds

  if (!latest) {
    return <span className="text-ink-3">ainda sem rodada</span>
  }

  return (
    <span className="text-ink-2">
      última rodada: {formatCalendarDay(latest.collectedAt)}, {latest.done} de {latest.total} consultas
    </span>
  )
}
