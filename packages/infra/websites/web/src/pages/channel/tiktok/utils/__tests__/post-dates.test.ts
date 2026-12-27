import { describe, expect, it } from 'vitest'

import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { makeVideoId } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  readPostSeconds,
  toBrazilDay,
  toCalendarDate,
} from '@/pages/channel/tiktok/utils/post-dates'

function readBrazilDate(instant: string): string {
  return toCalendarDate(toBrazilDay(readPostSeconds(makeVideoId(instant))))
}

describe('post dates', () => {
  it('reads the publication time from a video number of 19 digits', () => {
    expect(readPostSeconds('7720299344687205655')).toBe(1797522265)
  })

  it('counts the whole days of Brasília since 1970', () => {
    expect(toBrazilDay(1798081800)).toBe(20811)
  })

  it('turns the day of Brasília at 03:00 UTC and not at midnight UTC', () => {
    expect(readBrazilDate('2026-12-23T23:59:59-03:00')).toBe('2026-12-23')
    expect(readBrazilDate('2026-12-24T00:00:00-03:00')).toBe('2026-12-24')
    expect(readBrazilDate('2026-12-24T01:30:00Z')).toBe('2026-12-23')
  })

  it('writes a day in the format the calendar formatter accepts', () => {
    expect(formatCalendarDate(toCalendarDate(20811))).toBe('24/12/2026')
  })
})
