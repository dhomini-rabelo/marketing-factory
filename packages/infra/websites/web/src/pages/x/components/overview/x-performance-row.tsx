import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import {
  X_PERFORMANCE_COLUMNS_CLASS_NAME,
  X_PERFORMANCE_WITH_REPEATS_CLASS_NAME,
} from '@/pages/x/components/overview/x-performance-class-names'
import { XPerformancePosts } from '@/pages/x/components/overview/x-performance-posts'
import { XPerformanceRepeats } from '@/pages/x/components/overview/x-performance-repeats'
import { XYieldBar } from '@/pages/x/components/overview/x-yield-bar'
import { X_OPENING_LABELS } from '@/pages/x/utils/x-labels'
import {
  buildXOpeningKey,
  X_OPENING_POSTS_LABEL,
  type XOpeningRow,
} from '@/pages/x/utils/x-performance'

const METRICS = [
  { metric: 'posts', label: X_OPENING_POSTS_LABEL },
  { metric: 'share', label: 'Fatia' },
  { metric: 'bestPresence', label: 'Entre os mais fortes' },
  { metric: 'bookmarks', label: 'Salvos' },
] as const

type XPerformanceRowProps = {
  row: XOpeningRow
  scale: number
  hasRepeats: boolean
}

export function XPerformanceRow({ row, scale, hasRepeats }: XPerformanceRowProps) {
  return (
    <XDetails
      summary={
        <span
          className={cn(
            'inline-grid w-[calc(100%-1.5rem)] align-middle',
            hasRepeats ? X_PERFORMANCE_WITH_REPEATS_CLASS_NAME : X_PERFORMANCE_COLUMNS_CLASS_NAME,
          )}
        >
          <span className="font-semibold">{X_OPENING_LABELS[row.opening]}</span>
          <span className="flex items-center gap-2">
            <XYieldBar
              value={row.yieldValue}
              scale={scale}
              isHighlightable={row.isHighlightable}
            />
            <b>
              <XIndicatorValue indicatorKey={buildXOpeningKey(row.opening, 'yield')} />
            </b>
          </span>
          {METRICS.map(({ metric, label }) => (
            <span key={metric}>
              <span className="text-xs text-ink-3 sm:sr-only">{label}: </span>
              <XIndicatorValue indicatorKey={buildXOpeningKey(row.opening, metric)} />
            </span>
          ))}
          {hasRepeats && <XPerformanceRepeats opening={row.opening} />}
        </span>
      }
    >
      <XPerformancePosts opening={row.opening} />
    </XDetails>
  )
}
