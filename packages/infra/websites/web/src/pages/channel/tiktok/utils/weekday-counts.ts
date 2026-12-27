import type { PostWindow } from '@/pages/channel/tiktok/utils/posting-rhythm'
import type { ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'

export type WeekdayPeriod = PostWindow & { count: number }

export type WeekdayCount = { label: string; name: string; count: number }

const MONDAY_FIRST_OFFSET = 3

const WEEKDAYS = [
  { label: 'seg', name: 'segunda-feira' },
  { label: 'ter', name: 'terça-feira' },
  { label: 'qua', name: 'quarta-feira' },
  { label: 'qui', name: 'quinta-feira' },
  { label: 'sex', name: 'sexta-feira' },
  { label: 'sáb', name: 'sábado' },
  { label: 'dom', name: 'domingo' },
]

function listCountedDays(reading: ProfileReading): number[] {
  return reading.countedPosts.map((dated) => dated.day).filter((day) => day < reading.readDay)
}

export function findWeekdayPeriod(reading: ProfileReading): WeekdayPeriod | null {
  const days = listCountedDays(reading)

  if (days.length === 0) return null

  return { firstDay: Math.min(...days), lastDay: Math.max(...days), count: days.length }
}

export function countWeekdays(reading: ProfileReading): WeekdayCount[] {
  const weekdays = listCountedDays(reading).map(
    (day) => (day + MONDAY_FIRST_OFFSET) % WEEKDAYS.length,
  )

  return WEEKDAYS.map((weekday, index) => ({
    ...weekday,
    count: weekdays.filter((postWeekday) => postWeekday === index).length,
  }))
}
