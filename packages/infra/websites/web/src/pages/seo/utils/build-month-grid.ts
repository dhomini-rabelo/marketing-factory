const DAYS_PER_WEEK = 7
const ISO_DATE_LENGTH = 10

export type CalendarDay = {
  date: string
  dayOfMonth: number
  isCurrentMonth: boolean
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, ISO_DATE_LENGTH)
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarDay[] {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1))
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0))
  const leadingDays = firstDay.getUTCDay()
  const trailingDays = DAYS_PER_WEEK - 1 - lastDay.getUTCDay()
  const totalDays = leadingDays + lastDay.getUTCDate() + trailingDays

  return Array.from({ length: totalDays }, (_, offset) => {
    const date = new Date(Date.UTC(year, monthIndex, 1 - leadingDays + offset))
    return { date: toIsoDate(date), dayOfMonth: date.getUTCDate(), isCurrentMonth: date.getUTCMonth() === monthIndex }
  })
}
