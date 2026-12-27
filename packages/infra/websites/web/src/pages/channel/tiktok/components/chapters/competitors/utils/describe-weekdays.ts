import { describePeriod } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount, formatDay, joinNames } from '@/pages/channel/tiktok/utils/number-format'
import type { ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'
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

export function describeLeftOutDays(reading: ProfileReading): string | null {
  const pinnedCount = reading.posts.length - reading.countedPosts.length
  const readDayCount = reading.countedPosts.filter((dated) => dated.day >= reading.readDay).length
  const sentences = []

  if (pinnedCount === 1) {
    sentences.push('1 vídeo fixado ficou fora: é mais antigo que os não fixados lidos.')
  }

  if (pinnedCount > 1) {
    sentences.push(`${pinnedCount} vídeos fixados ficaram fora: são mais antigos que os não fixados lidos.`)
  }

  if (readDayCount > 0) {
    const videos = formatCount(readDayCount, 'vídeo', 'vídeos')
    const stayed = readDayCount === 1 ? 'ficou' : 'ficaram'

    sentences.push(`${videos} do dia da leitura ${stayed} fora: o dia não terminou.`)
  }

  return sentences.join(' ') || null
}
