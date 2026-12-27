import { describe, expect, it } from 'vitest'

import { XMissingReason, XStage, XStageStatus } from '@/api/models/x'
import { XIndicatorNote, XIndicatorUnit } from '@/api/models/x-indicators'

import {
  formatXChange,
  formatXCount,
  formatXIndicator,
  formatXValue,
  isXYield,
  X_LOAD_FAILED,
  X_NOT_COMPARABLE_HINT,
  X_YIELD_HINT,
} from '../utils/format-x-number'
import { formatXDate } from '../utils/format-x-date'
import { formatXPosition } from '../utils/x-posts'
import {
  countXCollectDays,
  countXMissingCollectDays,
  describeXCollectTime,
  X_COLLECT_RISK,
} from '../utils/x-collect-time'
import { buildCoverage, buildPostIndicator } from './x-competitor-fixtures'
import { buildIndicator, buildStages, COMPETITOR_NAMES } from './x-util-fixtures'

describe('X numbers', () => {
  it('writes an unknown value as not shown, never as zero or a dash', () => {
    expect(formatXCount(null)).toBe('não mostrado')
    expect(formatXIndicator(buildIndicator({ value: null }))).toBe('não mostrado')
    expect(
      formatXIndicator(buildIndicator({ value: null, note: XIndicatorNote.NOT_SHOWN })),
    ).toBe('não mostrado')
    expect(formatXCount(0)).toBe('0')
  })

  it('marks approximate values', () => {
    expect(formatXCount(16800, true)).toBe('≈ 16,8 mil')
    expect(formatXIndicator(buildIndicator({ value: 16800 }), true)).toBe('≈ 16,8 mil')
  })

  it('writes what was not calculated', () => {
    const indicator = buildIndicator({ value: null, note: XIndicatorNote.NOT_CALCULATED })

    expect(formatXIndicator(indicator)).toBe('não calculado')
  })

  it.each([
    [XIndicatorNote.FEW_POSTS, 2, 'poucos posts (2)'],
    [XIndicatorNote.SMALL_BASE, 7, 'base pequena (7)'],
  ])('keeps the number and adds the sample for %s', (note, sample, warning) => {
    const text = formatXIndicator(buildIndicator({ value: 40, note, sample }))

    expect(text).toContain('40')
    expect(text).toContain(warning)
  })

  it('writes the yield as a multiple of the normal of the account', () => {
    expect(formatXValue(1.7, XIndicatorUnit.RATIO)).toBe('1,7×')
    expect(formatXValue(1, XIndicatorUnit.RATIO)).toBe('1,0×')
    expect(X_YIELD_HINT).toBe('1× = o normal da conta')
  })

  it('writes a rate per thousand views as a plain number, not as a multiple of the normal', () => {
    const rate = buildIndicator({
      key: 'creators/approach/review/bookmarksPerThousandViews',
      value: 16.42,
      unit: XIndicatorUnit.RATIO,
    })

    expect(formatXIndicator(rate)).toBe('16,4')
    expect(isXYield(rate)).toBe(false)
  })

  it('writes the change only when both values are known', () => {
    expect(formatXChange(buildIndicator({ value: 500, previous: 200 }))).toBe('(+300)')
    expect(formatXChange(buildIndicator({ value: 6, previous: 10 }))).toBe('(−4)')
    expect(formatXChange(buildIndicator({ value: 500, previous: null }))).toBeNull()
    expect(formatXChange(buildIndicator({ value: null, previous: 200 }))).toBeNull()
  })

  it('has the texts for a failed load and a value that cannot be compared', () => {
    expect(X_LOAD_FAILED).toBe('não foi possível carregar')
    expect(X_NOT_COMPARABLE_HINT).toBe('não comparável com a rodada anterior')
  })
})

describe('X dates and collect time', () => {
  it('writes dates as DD/MM/AAAA', () => {
    expect(formatXDate('2026-03-05')).toBe('05/03/2026')
    expect(formatXDate('2026-12-24T10:00:00.000Z')).toBe('24/12/2026')
  })

  it('leaves the day out of a date that only has the month', () => {
    expect(formatXDate('2020-05')).toBe('05/2020')
  })

  it('takes up to 13 days with 6 competitors, rounding up', () => {
    expect(countXCollectDays(6)).toBe(13)
    expect(countXCollectDays(1)).toBe(4)
  })

  it('counts only the stages that are still missing', () => {
    const pilot = {
      name: 'tl;dv',
      reason: XMissingReason.PARTIAL,
      stages: {
        ...buildStages(XStageStatus.DONE),
        [XStage.REPUTATION]: XStageStatus.NOT_STARTED,
        [XStage.PEOPLE]: XStageStatus.INTERRUPTED,
      },
    }

    expect(
      countXMissingCollectDays({
        competitors: [pilot],
        creators: null,
        category: null,
        synthesis: null,
      }),
    ).toBe(2)
  })

  it('counts everything in a round with nothing saved', () => {
    const competitors = COMPETITOR_NAMES.map((name) => ({
      name,
      reason: XMissingReason.NOT_SAVED,
      stages: null,
    }))

    expect(COMPETITOR_NAMES).toHaveLength(6)
    expect(
      countXMissingCollectDays({
        competitors,
        creators: XMissingReason.NOT_SAVED,
        category: XMissingReason.NOT_SAVED,
        synthesis: XMissingReason.NOT_SAVED,
      }),
    ).toBe(13)
  })

  it('starts by the first competitor and warns about the account risk', () => {
    expect(describeXCollectTime(COMPETITOR_NAMES)).toBe(
      'Primeiro o piloto: só tl;dv, 2 dias. Depois, até 13 dias, com até 300 posts por dia.',
    )
    expect(X_COLLECT_RISK).toBe(
      'Ir devagar não garante que o X não bloqueie ou suspenda a conta.',
    )
  })
})

describe('X post position', () => {
  const indicator = (quarter: 1 | 3, quarterRank: number) =>
    buildPostIndicator(1, { quarter, quarterRank })

  it('names the months of the quarter instead of its number', () => {
    expect(formatXPosition(indicator(3, 1), buildCoverage(3))).toBe(
      'Post com mais interação de jun a set de 2026',
    )
  })

  it('keeps both years when the quarter crosses them and ranks the other posts', () => {
    expect(formatXPosition(indicator(1, 2), buildCoverage(1))).toBe(
      '2º post com mais interação de dez de 2025 a mar de 2026',
    )
  })

  it('falls back to the quarter number without the searched dates', () => {
    expect(formatXPosition(indicator(3, 1))).toBe('Post com mais interação no trimestre 3')
  })
})
