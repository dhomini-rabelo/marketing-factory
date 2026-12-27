import { describe, expect, it } from 'vitest'

import {
  formatCount,
  formatDay,
  formatDayMonth,
  formatFollowers,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import { readInstantSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'

const DAY = toBrazilDay(readInstantSeconds('2026-12-23T12:00:00-03:00'))

describe('number format', () => {
  it('keeps at most one decimal place and separates thousands with a dot', () => {
    expect([331.5, 798.46, 165, 137_200].map(formatNumber)).toEqual([
      '331,5',
      '798,5',
      '165',
      '137.200',
    ])
  })

  it('separates thousands only in followers written with digits alone', () => {
    expect(['149899', '1500', '29', '12,3 mil', '137.2K'].map(formatFollowers)).toEqual([
      '149.899',
      '1.500',
      '29',
      '12,3 mil',
      '137.2K',
    ])
  })

  it('picks the singular only for one', () => {
    expect([0, 1, 1021].map((value) => formatCount(value, 'dia', 'dias'))).toEqual([
      '0 dias',
      '1 dia',
      '1.021 dias',
    ])
  })

  it('joins names as a Portuguese list', () => {
    expect(joinNames(['tl;dv', 'Otter', 'Tactiq'])).toBe('tl;dv, Otter e Tactiq')
    expect(joinNames(['Otter'])).toBe('Otter')
  })

  it('writes a day with and without the year', () => {
    expect(formatDay(DAY)).toBe('23/12/2026')
    expect(formatDayMonth(DAY)).toBe('23/12')
  })
})
