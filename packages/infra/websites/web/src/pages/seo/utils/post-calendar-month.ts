import type { PostCalendar } from '@/pages/seo/utils/post-calendar-types'

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

type CalendarMonth = {
  year: number
  monthIndex: number
}

export function getCalendarMonth(calendar: PostCalendar): CalendarMonth {
  const [year, month] = (calendar.posts[0]?.date ?? calendar.generatedAt).split('-').map(Number)
  return { year, monthIndex: month - 1 }
}

export function formatMonthLabel(year: number, monthIndex: number, postCount: number): string {
  const postsLabel = postCount === 1 ? '1 post' : `${postCount} posts`
  return `${MONTH_NAMES[monthIndex]} de ${year} · ${postsLabel}`
}
