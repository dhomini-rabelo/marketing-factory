import { XIndicatorNote } from '@/api/models/x-indicators'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import {
  formatXChange,
  formatXIndicator,
  formatXIndicatorNumber,
  isXYield,
  X_LOAD_FAILED,
  X_NOT_CALCULATED,
  X_NOT_COMPARABLE_HINT,
  X_YIELD_HINT,
} from '@/pages/x/utils/format-x-number'
import { buildXIndicatorFocusKey } from '@/pages/x/utils/x-focus-key'

type XIndicatorValueProps = {
  indicatorKey: string
  isApproximate?: boolean
  showChange?: boolean
  isChangeApproximate?: boolean
  isFewPostsNoteAside?: boolean
  isFocusTarget?: boolean
}

export function XIndicatorValue({
  indicatorKey,
  isApproximate,
  showChange,
  isChangeApproximate = isApproximate,
  isFewPostsNoteAside,
  isFocusTarget = true,
}: XIndicatorValueProps) {
  const { indicators } = useXRound()
  const { ref } = useXFocusTarget<HTMLSpanElement>(buildXIndicatorFocusKey(indicatorKey))
  const indicator = indicators?.indicators.find((item) => item.key === indicatorKey)
  const missingText = indicators ? X_NOT_CALCULATED : X_LOAD_FAILED
  const canCompare = Boolean(showChange && indicators?.previousRoundId)
  const change = indicator && canCompare ? formatXChange(indicator, isChangeApproximate) : null
  const isNoteAside = isFewPostsNoteAside && indicator?.note === XIndicatorNote.FEW_POSTS
  const format = isNoteAside ? formatXIndicatorNumber : formatXIndicator
  const hints = [
    indicator && isXYield(indicator) && X_YIELD_HINT,
    indicator && canCompare && indicator.previous === null && X_NOT_COMPARABLE_HINT,
  ].filter(Boolean)

  return (
    <span
      ref={isFocusTarget ? ref : undefined}
      data-indicator={indicatorKey}
      title={hints.join('. ') || undefined}
    >
      {indicator ? format(indicator, isApproximate) : missingText}
      {change && <span className="ml-1 text-ink-2">{change}</span>}
    </span>
  )
}
