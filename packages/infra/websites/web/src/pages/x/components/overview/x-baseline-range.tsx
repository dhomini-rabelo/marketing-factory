import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXIndicatorFocusKey } from '@/pages/x/utils/x-focus-key'

type XBaselineRangeProps = {
  metric: string
}

export function XBaselineRange({ metric }: XBaselineRangeProps) {
  const { indicators } = useXRound()
  const { focusKey } = useXNavigation()
  const lowKey = `baseline/${metric}/low`
  const highKey = `baseline/${metric}/high`
  const hasValue = indicators?.indicators.some(
    (item) => (item.key === lowKey || item.key === highKey) && item.value !== null,
  )

  if (!hasValue) {
    const isHighFocused = focusKey === buildXIndicatorFocusKey(highKey)
    return <XIndicatorValue indicatorKey={isHighFocused ? highKey : lowKey} />
  }

  return (
    <>
      de <XIndicatorValue indicatorKey={lowKey} /> a <XIndicatorValue indicatorKey={highKey} />
    </>
  )
}
