import type { XCompetitor } from '@/api/models/x'
import { XStage } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XQuarterCard } from '@/pages/x/components/competitor/performance/x-quarter-card'
import { XYearRepeats } from '@/pages/x/components/competitor/performance/x-year-repeats'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { isXOldSample } from '@/pages/x/utils/x-missing-reason'
import { hasXQuarterPosts, isXYearNotSearched } from '@/pages/x/utils/x-year'

type XYearQuartersProps = {
  competitor: XCompetitor
}

export function XYearQuarters({ competitor }: XYearQuartersProps) {
  const { round, indicators } = useXRound()
  const quarters = [...competitor.coverage].sort((first, second) =>
    first.start.localeCompare(second.start),
  )
  const isNotRead =
    isXOldSample(round) &&
    isXYearNotSearched(competitor.coverage) &&
    indicators !== undefined &&
    !hasXQuarterPosts(competitor.name, indicators)

  return (
    <div className="grid gap-2">
      <h4 className="font-bold">O ano em quatro partes</h4>
      {(isNotRead || quarters.length === 0) && (
        <XReason
          field="coverage"
          stage={competitor.stages[XStage.BEST]}
          limits={competitor.limits}
        />
      )}
      {!isNotRead && (
        <>
          <ol aria-label="Trimestres" className="grid items-start gap-3 md:grid-cols-2">
            {quarters.map((coverage) => (
              <XQuarterCard key={coverage.quarter} competitor={competitor} coverage={coverage} />
            ))}
          </ol>
          <XYearRepeats competitorName={competitor.name} />
        </>
      )}
    </div>
  )
}
