import { cn } from '@/layout/utils/styles'

type XYieldBarProps = {
  value: number | null
  scale: number
  isHighlightable: boolean
}

export function XYieldBar({ value, scale, isHighlightable }: XYieldBarProps) {
  const isAboveNormal = isHighlightable && (value ?? 0) >= 1

  return (
    <span aria-hidden className="relative inline-block h-3 min-w-16 flex-1">
      <span className="absolute inset-0 overflow-hidden rounded-full bg-code-bg">
        <span
          className={cn('block h-full rounded-full', isAboveNormal ? 'bg-brand' : 'bg-ink-3/50')}
          style={{ width: `${((value ?? 0) / scale) * 100}%` }}
        />
      </span>
      <span
        className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-ink"
        style={{ left: `${100 / scale}%` }}
      />
    </span>
  )
}
