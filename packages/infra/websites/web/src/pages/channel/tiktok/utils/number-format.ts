import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { toCalendarDate } from '@/pages/channel/tiktok/utils/post-dates'

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

export function formatCount(value: number, singular: string, plural: string): string {
  return `${formatNumber(value)} ${value === 1 ? singular : plural}`
}

export function joinNames(names: string[]): string {
  return new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(names)
}

export function formatDay(day: number): string {
  return formatCalendarDate(toCalendarDate(day))
}

export function formatDayMonth(day: number): string {
  return formatDay(day).slice(0, 'DD/MM'.length)
}
