import type { XCompetitor } from '@/api/models/x'
import type { XCoverage } from '@/api/models/x-competitor'
import { ExpandableRow } from '@/layout/components/research/expandable-row'
import { XCompactPostList } from '@/pages/x/components/competitor/performance/x-compact-post-list'
import { XPostInteractions } from '@/pages/x/components/competitor/performance/x-post-interactions'
import { XQuarterBest } from '@/pages/x/components/competitor/performance/x-quarter-best'
import { XQuarterSituation } from '@/pages/x/components/competitor/performance/x-quarter-situation'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { listXQuarterPosts } from '@/pages/x/utils/x-year'

const STACKED_LABELS = [null, 'Busca', 'Mais forte']

type XQuarterRowProps = {
  competitor: XCompetitor
  coverage: XCoverage
}

export function XQuarterRow({ competitor, coverage }: XQuarterRowProps) {
  const { indicators } = useXRound()
  const quarter = indicators && listXQuarterPosts(competitor, coverage.quarter, indicators)
  const [best, ...others] = quarter?.top ?? []

  return (
    <ExpandableRow
      actionLabel="melhores"
      stackedLabels={STACKED_LABELS}
      cells={[
        `${formatXDate(coverage.start)} a ${formatXDate(coverage.end)}`,
        quarter ? (
          <XQuarterSituation coverage={coverage} limits={competitor.limits} posts={quarter} />
        ) : (
          X_LOAD_FAILED
        ),
        best ? <XPostInteractions post={best} /> : '–',
      ]}
    >
      <div className="grid gap-2.5">
        {best && <XQuarterBest post={best} />}
        {others.length > 0 && <XCompactPostList posts={others} />}
        <p className="text-[12px] text-ink-3">
          Busca: {coverage.query ?? 'não registrada'} · resultados lidos: {coverage.resultsRead} ·
          válidos: {coverage.valid}
          {coverage.reachedLimit && ' · parou no limite'}
        </p>
      </div>
    </ExpandableRow>
  )
}
