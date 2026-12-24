import { cn } from '@/layout/utils/styles'
import { formatXDate, formatXDayMonth } from '@/pages/x/utils/format-x-date'
import type { XWeek } from '@/pages/x/utils/x-limits'

type XWeekColumnProps = {
  week: XWeek
  highest: number
}

export function XWeekColumn({ week, highest }: XWeekColumnProps) {
  const { start, end, count, isIncomplete } = week

  return (
    <li className="relative flex min-w-5 max-w-12 flex-1 flex-col items-center gap-1">
      <span className="sr-only">
        {formatXDate(start)} a {formatXDate(end)}: {count}
        {isIncomplete && ' (semana incompleta)'}
      </span>
      <span aria-hidden className="text-xs font-semibold">
        {count}
        {isIncomplete && '*'}
      </span>
      <span aria-hidden className="flex h-16 w-full items-end border-b border-line">
        <span
          className={cn(
            'w-full rounded-t-1 bg-brand',
            isIncomplete &&
              'bg-transparent bg-[repeating-linear-gradient(45deg,var(--color-brand)_0_3px,transparent_3px_6px)]',
          )}
          style={{ height: `${(count / highest) * 100}%` }}
        />
      </span>
      <span
        aria-hidden
        className="rotate-180 text-xs text-ink-3 [writing-mode:vertical-rl] sm:rotate-0 sm:[writing-mode:horizontal-tb]"
      >
        {formatXDayMonth(start)}
      </span>
    </li>
  )
}
