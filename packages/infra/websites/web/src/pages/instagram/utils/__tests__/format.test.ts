import { describe, expect, it } from 'vitest'
import { formatAmount, formatCount, formatDate, formatRatio, formatTimes } from '../format'

describe('instagram number and date formats', () => {
  it('shortens large counts', () => {
    expect([9999, 12500, 120000, 1000000, 2500000].map(formatCount)).toEqual([
      '9.999',
      '12,5 mil',
      '120 mil',
      '1 milhão',
      '2,5 milhões',
    ])
  })

  it('agrees the word with the amount', () => {
    const views = (value: number) =>
      formatAmount({ value, singular: 'visualização', plural: 'visualizações' })

    expect(views(1)).toBe('1 visualização')
    expect(views(2000000)).toBe('2 milhões de visualizações')
  })

  it('writes ratios, times and dates in Portuguese', () => {
    expect(formatRatio(2.25)).toBe('2,3')
    expect(formatTimes(1.9)).toBe('1,9 vez')
    expect(formatTimes(2222)).toBe('2.222 vezes')
    expect(formatDate('2026-12-20T23:59:00.000Z')).toBe('20/12/2026')
  })
})
