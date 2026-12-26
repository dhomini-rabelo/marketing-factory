import { XIndicatorNote } from '@/api/models/x-indicators'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XComparisonMetricProps = {
  indicatorKey: string
  period?: string | null
}

export function XComparisonMetric({ indicatorKey, period }: XComparisonMetricProps) {
  const { indicators } = useXRound()
  const indicator = indicators?.indicators.find((item) => item.key === indicatorKey)
  const showSample =
    indicator !== undefined &&
    indicator.value !== null &&
    indicator.note !== XIndicatorNote.FEW_POSTS &&
    indicator.note !== XIndicatorNote.SMALL_BASE

  return (
    <>
      <XIndicatorValue indicatorKey={indicatorKey} showChange />
      {showSample && <p className="text-xs text-ink-3">{indicator.sample} posts</p>}
      {period && indicator && indicator.value !== null && (
        <p className="text-xs text-ink-3">{period}</p>
      )}
    </>
  )
}
