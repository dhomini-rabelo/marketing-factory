import { describe, expect, it } from 'vitest'
import { buildXPeriod } from '@domain/competitor-analysis/application/utils/build-x-period'

function listQuarterRanges(startedAt: string): string[] {
  return buildXPeriod(startedAt).quarters.map(
    (quarter) => `${quarter.quarter} ${quarter.start} ${quarter.end}`,
  )
}

describe('buildXPeriod', () => {
  it('covers the twelve months before the start in four contiguous quarters', () => {
    const period = buildXPeriod('2026-12-26T09:00:00-03:00')

    expect(period).toMatchObject({ start: '2025-12-26', end: '2026-12-26' })
    expect(listQuarterRanges('2026-12-26T09:00:00-03:00')).toEqual([
      '1 2025-12-26 2026-03-25',
      '2 2026-03-26 2026-06-25',
      '3 2026-06-26 2026-09-25',
      '4 2026-09-26 2026-12-26',
    ])
  })

  it('uses the date written in the start, whatever its timezone', () => {
    expect(buildXPeriod('2026-12-26T23:30:00-03:00').end).toBe('2026-12-26')
  })

  it('turns a day that does not exist into the last day of the month', () => {
    expect(buildXPeriod('2028-02-29T09:00:00Z').start).toBe('2027-02-28')
    expect(listQuarterRanges('2026-11-30T09:00:00Z')).toEqual([
      '1 2025-11-30 2026-02-27',
      '2 2026-02-28 2026-05-29',
      '3 2026-05-30 2026-08-29',
      '4 2026-08-30 2026-11-30',
    ])
  })
})
