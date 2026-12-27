import type { ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'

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

export function countWeekdays(reading: ProfileReading): WeekdayCount[] {
  const weekdays = reading.countedPosts
    .filter((dated) => dated.day < reading.readDay)
    .map((dated) => (dated.day + MONDAY_FIRST_OFFSET) % WEEKDAYS.length)

  return WEEKDAYS.map((weekday, index) => ({
    ...weekday,
    count: weekdays.filter((postWeekday) => postWeekday === index).length,
  }))
}
