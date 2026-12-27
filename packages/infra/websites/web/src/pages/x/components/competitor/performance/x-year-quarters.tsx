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
  stoppedNote?: string | null
}

export function XYearQuarters({ competitor, stoppedNote }: XYearQuartersProps) {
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

  const header = (
    <>
      {stoppedNote && <p className="font-semibold">{stoppedNote}</p>}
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
    </>
  )
  const hasTable = !isNotRead && quarters.length > 0
  const reason = (isNotRead || quarters.length === 0) && (
    <XReason field="coverage" stage={competitor.stages[XStage.BEST]} limits={competitor.limits} />
  )

  return (
    <div className="grid gap-2">
      {hasTable ? (
        <XTableCard>
          {header}
          <DataTable
            label="Trimestres"
            columns={['Trimestre', 'Busca', 'Mais forte', '']}
            hasActionColumn
            isStackedOnMobile
          >
            {quarters.map((coverage) => (
              <XQuarterRow key={coverage.quarter} competitor={competitor} coverage={coverage} />
            ))}
          </DataTable>
        </XTableCard>
      ) : (
        <div className="grid gap-1 rounded-3 bg-card p-3 text-[13px] shadow-1">
          {header}
          {reason}
        </div>
      )}
      {!isNotRead && <XYearRepeats competitorName={competitor.name} />}
    </div>
  )
}
