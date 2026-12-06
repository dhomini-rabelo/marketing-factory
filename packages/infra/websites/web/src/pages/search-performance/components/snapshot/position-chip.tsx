import { cn } from '@/layout/utils/styles'
import { formatDecimal } from '@/pages/search-performance/utils/format-snapshot-values'
import { getPositionToneClassName } from '@/pages/search-performance/utils/position-tone'

type PositionChipProps = {
  position: number | null
}

export function PositionChip({ position }: PositionChipProps) {
  return (
    <span
      className={cn(
        'inline-block min-w-[46px] rounded-full px-2 py-[3px] text-center text-[12.5px] font-bold tabular-nums',
        getPositionToneClassName(position),
      )}
    >
      {position === null ? '—' : formatDecimal(position)}
    </span>
  )
}
