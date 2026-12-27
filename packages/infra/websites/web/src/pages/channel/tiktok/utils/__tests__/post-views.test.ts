import { describe, expect, it } from 'vitest'

import { describeViews, readViews } from '@/pages/channel/tiktok/utils/post-views'

describe('post views', () => {
  it.each([
    ['326', 326, '326'],
    ['1,234', 1234, '1.234'],
    ['1.234', 1234, '1.234'],
    ['1,234,567', 1234567, '1.234.567'],
  ])('reads the whole number %s as it is', (views, amount, description) => {
    expect(readViews(views)).toEqual({ amount, isRounded: false })
    expect(describeViews(views)).toBe(description)
  })

  it.each([
    ['137.2K', 137200, 'cerca de 137\u00a0mil'],
    ['137,2K', 137200, 'cerca de 137\u00a0mil'],
    ['137.2k', 137200, 'cerca de 137\u00a0mil'],
    ['1.2M', 1200000, 'cerca de 1,2\u00a0mi'],
    ['1,2m', 1200000, 'cerca de 1,2\u00a0mi'],
  ])('reads the abbreviated number %s as rounded', (views, amount, description) => {
    expect(readViews(views)).toEqual({ amount, isRounded: true })
    expect(describeViews(views)).toBe(description)
  })

  it.each([
    ['137,2 mil', 137200, 'cerca de 137\u00a0mil'],
    ['137,2\u00a0mil', 137200, 'cerca de 137\u00a0mil'],
    ['137,2mil', 137200, 'cerca de 137\u00a0mil'],
    ['45,1 MIL', 45100, 'cerca de 45\u00a0mil'],
    ['1,2 mi', 1200000, 'cerca de 1,2\u00a0mi'],
    ['1,2\u00a0mi', 1200000, 'cerca de 1,2\u00a0mi'],
    ['1,2 Mi', 1200000, 'cerca de 1,2\u00a0mi'],
  ])('reads the number %s written in Portuguese as rounded', (views, amount, description) => {
    expect(readViews(views)).toEqual({ amount, isRounded: true })
    expect(describeViews(views)).toBe(description)
  })

  it('has no number for missing views and says why', () => {
    const views = { missing: 'a página não mostra o número' }

    expect(readViews(views)).toBeNull()
    expect(describeViews(views)).toBe('não coletado: a página não mostra o número')
  })

  it.each(['muitas', '12,34', '1,234.567', '1.2B', '1,2 milhão', 'mil', ''])(
    'keeps the unrecognized text "%s" without a number',
    (views) => {
      expect(readViews(views)).toBeNull()
      expect(describeViews(views)).toBe(views)
    },
  )
})
