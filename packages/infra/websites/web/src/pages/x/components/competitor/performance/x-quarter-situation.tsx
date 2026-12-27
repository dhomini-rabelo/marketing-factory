import { XCoverageStatus, type XCoverage, type XLimits } from '@/api/models/x-competitor'
import { XReason } from '@/pages/x/components/common/x-reason'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { isXOldSample } from '@/pages/x/utils/x-missing-reason'
import { X_COVERAGE_LABELS, type XQuarterPosts } from '@/pages/x/utils/x-year'

type XQuarterSituationProps = {
  coverage: XCoverage
  limits: XLimits
  posts: XQuarterPosts
}

export function XQuarterSituation({ coverage, limits, posts }: XQuarterSituationProps) {
  const { round } = useXRound()
  const hasPosts = posts.top.length > 0
  const isNotRead = isXOldSample(round) && coverage.status === XCoverageStatus.NOT_STARTED
  const isContradicted = hasPosts && coverage.status === XCoverageStatus.CONFIRMED_EMPTY
  const label =
    isContradicted || isNotRead ? undefined : X_COVERAGE_LABELS[coverage.status]

  if (!hasPosts && posts.hasHiddenInteractions) {
    return <p className="text-ink-2">{label ?? 'O X não mostrou as interações dos posts'}</p>
  }

  if (isNotRead && !hasPosts) {
    return <XReason field="coverage" />
  }

  if (!label) {
    const postsText =
      coverage.status === XCoverageStatus.DONE ? 'Busca concluída' : 'Há post neste trimestre'

    return (
      <p className="text-ink-2">{hasPosts ? postsText : 'Nenhum post gravado neste trimestre'}</p>
    )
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
