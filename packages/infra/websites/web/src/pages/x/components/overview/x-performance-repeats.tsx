import type { XOpening } from '@/api/models/x-competitor'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { findXRepeatingCompetitors } from '@/pages/x/utils/x-performance'

type XPerformanceRepeatsProps = {
  opening: XOpening
}

export function XPerformanceRepeats({ opening }: XPerformanceRepeatsProps) {
  const { round, indicators } = useXRound()
  const names = findXRepeatingCompetitors({
    indicators: indicators?.indicators ?? [],
    competitorNames: round.expectedCompetitors.map((competitor) => competitor.name),
    opening,
  })

  return (
    <span className={names.length > 0 ? undefined : 'text-ink-2'}>
      <span className="text-xs text-ink-3 sm:sr-only">Onde se repete: </span>
      {names.length > 0 ? names.join(', ') : 'em nenhum'}
    </span>
  )
}
