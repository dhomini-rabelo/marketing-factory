import { describe, expect, it } from 'vitest'

import {
  TiktokMarket,
  TiktokStatementKind,
  TiktokTone,
  TiktokYesNo,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokContentSheet,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listAdItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { spreadExamples } from '@/pages/channel/tiktok/utils/spread-examples'
import { tallySheets } from '@/pages/channel/tiktok/utils/tally-sheets'

function makeItems(openings: string[], themes: string[] = []) {
  const base = makeTiktokRoundData()
  const ads = openings.map((opening, position) =>
    makeTiktokAd({
      opening,
      sheet: makeTiktokContentSheet({
        theme: { kind: TiktokStatementKind.HYPOTHESIS, text: themes[position] ?? 'agenda' },
        tone: TiktokTone.INFORMAL,
        humor: TiktokYesNo.NO,
      }),
    }),
  )

  return listAdItems(makeTiktokRoundData({ content: { ...base.content, ads } }), TiktokMarket.BRAZIL)
}

describe('spread of the examples', () => {
  it('shows a different example in each table while there are items left', () => {
    const items = makeItems(['A', 'B', 'C'])
    const tallies = [tallySheets(items, 'theme'), tallySheets(items, 'tone'), tallySheets(items, 'humor')]

    const examples = spreadExamples(tallies, 3).map((tally) => tally.rows[0].items[0].opening)

    expect(new Set(examples).size).toBe(3)
  })

  it('serves the row with fewer options before the one that can choose', () => {
    const items = makeItems(['A', 'B'], ['only', 'wide'])
    const tallies = [tallySheets(items, 'tone'), tallySheets(items, 'theme')]

    const spread = spreadExamples(tallies, 3)

    expect(spread[1].rows.map((row) => row.items[0].opening)).toEqual(['A', 'B'])
    expect(spread[0].rows[0].items[0].opening).toBeDefined()
  })

  it('does not change the tallies it receives', () => {
    const items = makeItems(['A', 'B', 'C'])
    const tallies = [tallySheets(items, 'theme'), tallySheets(items, 'tone')]
    const readOpenings = () => tallies.flatMap((tally) => tally.rows[0].items.map((item) => item.opening))

    spreadExamples(tallies, 3)

    expect(readOpenings()).toEqual(['A', 'B', 'C', 'A', 'B', 'C'])
  })
})
