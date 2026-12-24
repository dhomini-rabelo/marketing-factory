import type {
  XDateRange,
  XQuarterNumber,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const ISO_DATE_LENGTH = 10
const PERIOD_MONTHS = 12
const QUARTER_MONTHS = 3
const QUARTER_NUMBERS: XQuarterNumber[] = [1, 2, 3, 4]

export type XQuarter = XDateRange & { quarter: XQuarterNumber }

export type XPeriod = XDateRange & { quarters: XQuarter[] }

export function buildXPeriod(startedAt: string): XPeriod {
  const end = startedAt.slice(0, ISO_DATE_LENGTH)
  const start = addMonths(end, -PERIOD_MONTHS)
  const quarterStarts = QUARTER_NUMBERS.map((_, index) => addMonths(start, index * QUARTER_MONTHS))
  const quarters = QUARTER_NUMBERS.map((quarter, index) => {
    const nextStart = quarterStarts[index + 1]

    return {
      quarter,
      start: quarterStarts[index],
      end: nextStart ? getPreviousDay(nextStart) : end,
    }
  })

  return { start, end, quarters }
}

function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split('-').map(Number)
  const targetMonthIndex = month - 1 + months
  const lastDayOfTargetMonth = new Date(Date.UTC(year, targetMonthIndex + 1, 0)).getUTCDate()

  return formatDate(Date.UTC(year, targetMonthIndex, Math.min(day, lastDayOfTargetMonth)))
}

function getPreviousDay(date: string): string {
  const [year, month, day] = date.split('-').map(Number)

  return formatDate(Date.UTC(year, month - 1, day - 1))
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, ISO_DATE_LENGTH)
}
