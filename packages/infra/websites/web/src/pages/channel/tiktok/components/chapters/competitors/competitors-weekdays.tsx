import { describeBusiestWeekday } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-weekdays'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import type { WeekdayCount, WeekdayPeriod } from '@/pages/channel/tiktok/utils/weekday-counts'

type CompetitorsWeekdaysProps = {
  brand: string
  weekdays: WeekdayCount[]
  period: WeekdayPeriod | null
  leftOut: string | null
}

export function CompetitorsWeekdays({ brand, weekdays, period, leftOut }: CompetitorsWeekdaysProps) {
  const highestCount = Math.max(...weekdays.map((day) => day.count))

  const leftOutNote = leftOut && <p className="text-[12px] text-ink-3">{leftOut}</p>

  if (period === null) return leftOutNote

  return (
    <>
      <FindingLine>{describeBusiestWeekday(weekdays, period)}</FindingLine>
      <ul
        aria-label={`Vídeos de ${brand} por dia da semana`}
        className="grid grid-cols-7 gap-2 rounded-3 bg-card p-3 shadow-1"
      >
        {weekdays.map((day) => (
          <li key={day.label} className="grid justify-items-center gap-1 text-[12px]">
            <div className="flex h-14 w-8 items-end">
              <div
                className="w-full bg-brand"
                style={{ height: `${(day.count / highestCount) * 100}%` }}
              />
            </div>
            <span className="font-bold">{day.count}</span>
            <span className="text-ink-3">{day.label}</span>
          </li>
        ))}
      </ul>
      {leftOutNote}
    </>
  )
}
