import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'
import type { WeekdayCount } from '@/pages/channel/tiktok/utils/weekday-counts'

type CompetitorsWeekdaysProps = { brand: string; weekdays: WeekdayCount[] }

export function CompetitorsWeekdays({ brand, weekdays }: CompetitorsWeekdaysProps) {
  const total = weekdays.reduce((sum, day) => sum + day.count, 0)
  const busiestDay = weekdays.reduce((busiest, day) => (day.count > busiest.count ? day : busiest))

  if (total === 0) return null

  return (
    <>
      <FindingLine>
        O dia mais usado é {busiestDay.name}: {busiestDay.count} de{' '}
        {formatCount(total, 'vídeo', 'vídeos')}.
      </FindingLine>
      <ul
        aria-label={`Vídeos de ${brand} por dia da semana`}
        className="grid grid-cols-7 gap-2 rounded-3 bg-card p-3 shadow-1"
      >
        {weekdays.map((day) => (
          <li key={day.label} className="grid justify-items-center gap-1 text-[12px]">
            <div className="flex h-14 w-8 items-end">
              <div
                className="w-full bg-brand"
                style={{ height: `${(day.count / busiestDay.count) * 100}%` }}
              />
            </div>
            <span className="font-bold">{day.count}</span>
            <span className="text-ink-3">{day.label}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
