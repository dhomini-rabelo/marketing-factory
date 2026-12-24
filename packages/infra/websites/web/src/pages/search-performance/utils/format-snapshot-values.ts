const SNAPSHOT_LOCALE = 'pt-BR'

export function formatNumber(value: number): string {
  return value.toLocaleString(SNAPSHOT_LOCALE)
}

export function formatDecimal(value: number): string {
  return value.toLocaleString(SNAPSHOT_LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function formatPercent(value: number): string {
  return `${formatDecimal(value)}%`
}

export function formatCalendarDate(date: string): string {
  return date.split('-').reverse().join('/')
}
