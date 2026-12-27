import { describePeriod } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'
import { findWeekSpan } from '@/pages/channel/tiktok/utils/weekly-timeline'

type CompetitorsWeekBarsProps = {
  weeklyCounts: (number | null)[]
  highestCount: number
  readDay: number
}

function describeWeek(readDay: number, index: number, count: number): string {
  const period = describePeriod({ ...findWeekSpan(readDay, index), count })

  return `Semana ${period}: ${formatCount(count, 'vídeo', 'vídeos')}`
}

export function CompetitorsWeekBars({
  weeklyCounts,
  highestCount,
  readDay,
}: CompetitorsWeekBarsProps) {
  const unreadWeeks = weeklyCounts.filter((count) => count === null).length
  const readCounts = weeklyCounts.filter((count) => count !== null)

  return (
    <div className="grid h-10 grid-cols-[repeat(52,minmax(0,1fr))] gap-px border-b border-line">
      {unreadWeeks > 0 && (
        <div
          className="flex items-center justify-center whitespace-nowrap rounded-2 border border-dashed border-line bg-code-bg text-[10.5px] text-ink-3"
          style={{ gridColumn: `span ${unreadWeeks}` }}
        >
          não carregado
        </div>
      )}
      {readCounts.map((count, index) => (
        <div
          key={index}
          role="img"
          className="flex items-end"
          aria-label={describeWeek(readDay, unreadWeeks + index, count)}
          title={describeWeek(readDay, unreadWeeks + index, count)}
        >
          <div
            className="w-full bg-brand"
            style={{ height: `${(count / Math.max(1, highestCount)) * 100}%` }}
          />
        </div>
      ))}
    </div>
  )
}
