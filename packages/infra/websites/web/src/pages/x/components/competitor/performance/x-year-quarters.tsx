import { XTableCard } from '@/pages/x/components/common/x-table-card'
import type { XCompetitor } from '@/api/models/x'
import { XStage } from '@/api/models/x'
import { DataTable } from '@/layout/components/research/data-table'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XQuarterRow } from '@/pages/x/components/competitor/performance/x-quarter-row'
import { XYearRepeats } from '@/pages/x/components/competitor/performance/x-year-repeats'
import { useXChapterId } from '@/pages/x/contexts/x-chapter-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { isXOldSample } from '@/pages/x/utils/x-missing-reason'
import { formatXRecentPeriod } from '@/pages/x/utils/x-recent-period'
import { hasXQuarterPosts, isXYearNotSearched } from '@/pages/x/utils/x-year'

type XYearQuartersProps = {
  competitor: XCompetitor
}

export function XYearQuarters({ competitor }: XYearQuartersProps) {
  const { round, indicators } = useXRound()
  const chapterId = useXChapterId()
  const period = formatXRecentPeriod(competitor)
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
      {chapterId !== 'companies' && (
        <p className="text-ink-2">
          Publicações por semana:{' '}
          <XIndicatorValue indicatorKey={buildXCompetitorKey(competitor.name, 'postsPerWeek')} />
        </p>
      )}
      {chapterId !== 'companies' && period && (
        <p className="text-xs text-ink-3">Conta só os posts {period}, sem respostas nem reposts.</p>
      )}
      {(isNotRead || quarters.length === 0) && (
        <XReason
          field="coverage"
          isCard
          stage={competitor.stages[XStage.BEST]}
          limits={competitor.limits}
        />
      )}
      {!isNotRead && (
        <>
          {quarters.length > 0 && (
            <XTableCard>
              <DataTable
                label="Trimestres"
                columns={['Trimestre', 'Busca', 'Mais forte', '']}
                hasActionColumn
              >
                {quarters.map((coverage) => (
                  <XQuarterRow key={coverage.quarter} competitor={competitor} coverage={coverage} />
                ))}
              </DataTable>
            </XTableCard>
          )}
          <XYearRepeats competitorName={competitor.name} />
        </>
      )}
    </div>
  )
}
