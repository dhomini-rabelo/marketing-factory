import type { ReactNode } from 'react'

type ValueBarProps = {
  value: number
  max: number
  label?: ReactNode
}

const PERCENT = 100

export function ValueBar({ value, max, label }: ValueBarProps) {
  const width = max > 0 ? (value / max) * PERCENT : 0

  return (
    <span className="flex items-center gap-2">
      <span className="h-2 min-w-8 flex-1 overflow-hidden rounded-full bg-bg">
        <span className="block h-full rounded-full bg-brand/70" style={{ width: `${width}%` }} />
      </span>
      {label !== undefined && <span className="min-w-[48px] text-right font-bold tabular-nums">{label}</span>}
    </span>
  )
}
