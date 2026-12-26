import type { TiktokRoundSummary } from '@/api/models/tiktok'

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

  return <span className="text-ink-3">ainda sem rodada</span>
}
