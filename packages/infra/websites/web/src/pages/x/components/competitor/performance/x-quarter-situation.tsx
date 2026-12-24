import { XCoverageStatus, type XCoverage, type XLimits } from '@/api/models/x-competitor'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_COVERAGE_LABELS, type XQuarterPosts } from '@/pages/x/utils/x-year'

type XQuarterSituationProps = {
  coverage: XCoverage
  limits: XLimits
  posts: XQuarterPosts
}

export function XQuarterSituation({ coverage, limits, posts }: XQuarterSituationProps) {
  const hasPosts = posts.top.length > 0
  const isContradicted = hasPosts && coverage.status === XCoverageStatus.CONFIRMED_EMPTY
  const label = isContradicted ? undefined : X_COVERAGE_LABELS[coverage.status]

  if (!hasPosts && posts.hasHiddenInteractions) {
    return <p className="text-ink-2">{label ?? 'O X não mostrou as interações dos posts'}</p>
  }

  if (!label) {
    return hasPosts ? null : <p className="text-ink-2">Nenhum post gravado neste trimestre</p>
  }

  return (
    <div className="grid gap-1 text-ink-2">
      <p>{label}</p>
      {coverage.status === XCoverageStatus.UNAVAILABLE && (
        <XReason field="coverage" limits={limits} />
      )}
    </div>
  )
}
