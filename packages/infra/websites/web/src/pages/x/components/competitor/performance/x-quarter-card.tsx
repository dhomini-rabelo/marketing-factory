import type { XCompetitor } from '@/api/models/x'
import type { XCoverage } from '@/api/models/x-competitor'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XCompactPostList } from '@/pages/x/components/competitor/performance/x-compact-post-list'
import { XQuarterBest } from '@/pages/x/components/competitor/performance/x-quarter-best'
import { XQuarterSituation } from '@/pages/x/components/competitor/performance/x-quarter-situation'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { listXQuarterPosts } from '@/pages/x/utils/x-year'

type XQuarterCardProps = {
  competitor: XCompetitor
  coverage: XCoverage
}

export function XQuarterCard({ competitor, coverage }: XQuarterCardProps) {
  const { indicators } = useXRound()
  const range = `${formatXDate(coverage.start)} a ${formatXDate(coverage.end)}`
  const quarter = indicators && listXQuarterPosts(competitor, coverage.quarter, indicators)

  return (
    <li aria-label={range} className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
      <div className="grid gap-1.5 px-3.5 py-3">
        <p className="font-bold">{range}</p>
        {!quarter && <p className="text-ink-2">{X_LOAD_FAILED}</p>}
        {quarter && (
          <XQuarterSituation coverage={coverage} limits={competitor.limits} posts={quarter} />
        )}
        {quarter && quarter.top.length > 0 && <XQuarterBest post={quarter.top[0]} />}
      </div>
      {quarter && quarter.top.length > 0 && (
        <XDetails summary="Ver os mais fortes do trimestre">
          <XCompactPostList posts={quarter.top} />
        </XDetails>
      )}
    </li>
  )
}
