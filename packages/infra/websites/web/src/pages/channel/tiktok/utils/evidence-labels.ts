import { TiktokStatementKind } from '@/api/models/tiktok-round-data'

export const KIND_LABELS: Record<TiktokStatementKind, string> = {
  [TiktokStatementKind.FACT]: 'Fato',
  [TiktokStatementKind.HYPOTHESIS]: 'Hipótese',
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export function formatShortDay(day: string): string {
  const [, month, date] = day.split('-')
  const monthName = MONTHS[Number(month) - 1]

  return date && monthName ? `${date.slice(0, 2)} ${monthName}` : day
}
