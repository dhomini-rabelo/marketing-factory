import { describe, expect, it } from 'vitest'

import {
  TiktokGapMissing,
  TiktokMarket,
  TiktokStatementKind,
  type TiktokCrossReadingRow,
  type TiktokGap,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokCompetitorAd,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  describeContentCoverage,
  readContentCoverage,
  splitGaps,
} from '@/pages/channel/tiktok/utils/cross-reading'

function sheetAbout(theme: string) {
  return makeTiktokContentSheet({ theme: { kind: TiktokStatementKind.HYPOTHESIS, text: theme } })
}

function makeRound(): TiktokRoundData {
  const base = makeTiktokRoundData()
  const creator = makeTiktokCreator()

  return makeTiktokRoundData({
    content: {
      ...base.content,
      ads: [makeTiktokAd({ sheet: sheetAbout('next steps') }), makeTiktokAd({ sheet: sheetAbout('minutes') })],
    },
    creators: {
      ...base.creators,
      fromTool: [{ ...creator, video: { ...creator.video, sheet: sheetAbout('next steps') } }],
    },
    competitors: { ...base.competitors, ads: [makeTiktokCompetitorAd({ sheet: sheetAbout('next steps') })] },
  })
}

function makeRow(overrides: Partial<TiktokCrossReadingRow> = {}): TiktokCrossReadingRow {
  return { ...makeTiktokRoundData().opportunities.crossReading[0], ...overrides }
}

function makeGap(overrides: Partial<TiktokGap>): TiktokGap {
  return { ...makeTiktokRoundData().opportunities.gaps[0], ...overrides }
}

describe('readContentCoverage', () => {
  it('counts the ads and videos of the row market that carry the theme, leaving competitor ads out', () => {
    const coverage = readContentCoverage(makeRound(), makeRow({ contentTheme: 'next steps' }))

    expect(coverage).toEqual({ kind: 'present', count: 2, total: 3 })
    expect(describeContentCoverage(coverage)).toBe('2 de 3 itens anotados')
  })

  it('says the theme did not show up, with the real number of items', () => {
    const withoutTheme = readContentCoverage(makeRound(), makeRow({ contentTheme: null }))
    const unseenTheme = readContentCoverage(makeRound(), makeRow({ contentTheme: 'pricing' }))

    expect(withoutTheme).toEqual({ kind: 'absent', total: 3 })
    expect(unseenTheme).toEqual({ kind: 'absent', total: 3 })
    expect(describeContentCoverage(unseenTheme)).toBe('não apareceu nos 3 itens anotados')
  })

  it('says not collected when the market has no annotated item, whatever the theme', () => {
    const themed = readContentCoverage(makeRound(), makeRow({ market: TiktokMarket.ABROAD, contentTheme: 'next steps' }))
    const unthemed = readContentCoverage(makeRound(), makeRow({ market: TiktokMarket.ABROAD, contentTheme: null }))

    expect(themed).toEqual({ kind: 'notCollected' })
    expect(unthemed).toEqual({ kind: 'notCollected' })
    expect(describeContentCoverage(themed)).toBe('não coletado')
  })

  it('writes a single annotated item in the singular', () => {
    expect(describeContentCoverage({ kind: 'present', count: 1, total: 1 })).toBe('1 de 1 item anotado')
    expect(describeContentCoverage({ kind: 'absent', total: 1 })).toBe('não apareceu no único item anotado')
  })
})

describe('splitGaps', () => {
  it('hides only the content gaps of a market without annotated items', () => {
    const base = makeRound()
    const brazilRow = makeRow({ id: 'brazil-row' })
    const abroadRow = makeRow({ id: 'abroad-row', market: TiktokMarket.ABROAD })
    const gaps = [
      makeGap({ id: 'brazil-content', crossReadingId: brazilRow.id, missing: TiktokGapMissing.CONTENT }),
      makeGap({ id: 'abroad-content', crossReadingId: abroadRow.id, missing: TiktokGapMissing.CONTENT }),
      makeGap({ id: 'abroad-promise', crossReadingId: abroadRow.id, missing: TiktokGapMissing.PROMISE }),
    ]

    const split = splitGaps({
      ...base,
      opportunities: { ...base.opportunities, crossReading: [brazilRow, abroadRow], gaps },
    })

    expect(split.shown.map((gap) => gap.id)).toEqual(['brazil-content', 'abroad-promise'])
    expect(split.hiddenWithoutContent.map((gap) => gap.id)).toEqual(['abroad-content'])
  })
})
