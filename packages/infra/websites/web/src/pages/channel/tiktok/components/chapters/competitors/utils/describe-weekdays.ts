import { describePeriod } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount, formatDay, joinNames } from '@/pages/channel/tiktok/utils/number-format'
import type { WeekdayCount, WeekdayPeriod } from '@/pages/channel/tiktok/utils/weekday-counts'

export function describeBusiestWeekday(weekdays: WeekdayCount[], period: WeekdayPeriod): string {
  const highest = Math.max(...weekdays.map((day) => day.count))
  const busiest = weekdays.filter((day) => day.count === highest)

  if (period.count === 1) {
    return `Só 1 vídeo entra na conta, de ${formatDay(period.firstDay)} (${busiest[0].name}): pouco para dizer qual é o dia mais usado.`
  }

  const opening = `Nos vídeos lidos ${describePeriod(period)}`

  if (busiest.length === 1) {
    return `${opening}, o dia mais usado é ${busiest[0].name}: ${highest} de ${formatCount(period.count, 'vídeo', 'vídeos')}.`
  }

  const tied = joinNames(busiest.map((day) => day.name))

  return `${opening}, não há um dia mais usado: ${tied} empatam, com ${formatCount(highest, 'vídeo', 'vídeos')} cada.`
}
