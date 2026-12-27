import { describe, expect, it } from 'vitest'

import {
  TiktokCallToAction,
  TiktokMarket,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTone,
  TiktokYesNo,
  type TiktokAd,
  type TiktokContentSheet,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { makeInsidePages } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { tallyBy, tallySheets } from '@/pages/channel/tiktok/utils/tally-sheets'

function hypothesis(text: string) {
  return { kind: TiktokStatementKind.HYPOTHESIS as const, text }
}

function makeItems(ads: TiktokAd[], videoSheets: Partial<TiktokContentSheet>[] = []) {
  const base = makeTiktokRoundData()
  const round = makeTiktokRoundData({
    content: { ...base.content, ads },
    creators: {
      ...base.creators,
      fromTool: videoSheets.map((sheet) => {
        const creator = makeTiktokCreator()

        return { ...creator, video: { ...creator.video, sheet: makeTiktokContentSheet(sheet) } }
      }),
    },
  })

  return listAnnotatedItems(round, TiktokMarket.BRAZIL)
}

function adsWith(sheets: Partial<TiktokContentSheet>[]) {
  return sheets.map((sheet) => makeTiktokAd({ sheet: makeTiktokContentSheet(sheet) }))
}

function countRows(rows: { label: string; count: number }[]) {
  return rows.map((row) => [row.label, row.count])
}

describe('tally of the content sheets', () => {
  it('counts theme, pain and promise by their text, ads apart from videos', () => {
    const sheet = { theme: hypothesis('agenda'), pain: hypothesis('delay'), promise: hypothesis('speed') }
    const items = makeItems(adsWith([sheet, sheet]), [sheet])

    for (const [key, label] of [
      ['theme', 'agenda'],
      ['pain', 'delay'],
      ['promise', 'speed'],
    ] as const) {
      expect(tallySheets(items, key).rows).toMatchObject([{ label, count: 3, adCount: 2, videoCount: 1 }])
    }
  })

  it('does not mix the markets', () => {
    const items = makeItems([
      makeTiktokAd(),
      makeTiktokAd({ market: TiktokMarket.ABROAD, sheet: makeTiktokContentSheet({ theme: hypothesis('abroad') }) }),
    ])

    expect(countRows(tallySheets(items, 'theme').rows)).toEqual([['meeting notes', 1]])
  })

  it('counts an option written by hand under its own text', () => {
    const items = makeItems(
      adsWith([
        { tone: { other: 'irônico' }, speaker: { other: 'mascote' }, mediaFormat: { other: 'live' } },
        { tone: TiktokTone.FORMAL, speaker: TiktokSpeaker.ACTOR, videoType: { other: 'entrevista' } },
      ]),
    )

    expect(tallySheets(items, 'tone').rows.map((row) => row.label)).toEqual(['irônico', 'formal'])
    expect(tallySheets(items, 'speaker').rows.map((row) => row.label)).toEqual(['mascote', 'ator'])
    expect(tallySheets(items, 'mediaFormat').rows.map((row) => row.label)).toEqual(['live', 'vídeo'])
    expect(tallySheets(items, 'videoType').rows.map((row) => row.label)).toEqual(['demonstração', 'entrevista'])
  })

  it('keeps what cannot be told apart from the rows, inside the total', () => {
    const items = makeItems(adsWith([{ humor: TiktokYesNo.UNKNOWN }, { humor: TiktokYesNo.NO }]))
    const tally = tallySheets(items, 'humor')

    expect(countRows(tally.rows)).toEqual([['não', 1]])
    expect(tally.unknownItems).toHaveLength(1)
    expect(tally.total).toBe(2)
    expect(tally.absentItems).toEqual([])
    expect(tally.absentLabel).toBeNull()
  })

  it('treats no call to action as an absence, not as a row', () => {
    const items = makeItems([makeTiktokAd({ callToAction: TiktokCallToAction.NONE }), makeTiktokAd()])
    const tally = tallySheets(items, 'callToAction')

    expect(countRows(tally.rows)).toEqual([['testar grátis', 1]])
    expect(tally.absentItems).toHaveLength(1)
    expect(tally.absentLabel).toBe('sem chamada')
    expect(tally.total).toBe(2)
  })

  it('treats an empty on screen text as an absence, not as a row', () => {
    const items = makeItems(adsWith([{ onScreenText: '' }, { onScreenText: 'Try it' }]))
    const tally = tallySheets(items, 'onScreenText')

    expect(countRows(tally.rows)).toEqual([['Try it', 1]])
    expect(tally.absentItems).toHaveLength(1)
    expect(tally.absentLabel).toBe('sem texto na tela')
  })

  it('takes a media without video type out of the video type total', () => {
    const items = makeItems(adsWith([{ videoType: null }, {}]))
    const tally = tallySheets(items, 'videoType')

    expect(tally.total).toBe(1)
    expect(countRows(tally.rows)).toEqual([['demonstração', 1]])
  })

  it('calls a sample of 4 items small and a sample of 5 enough', () => {
    const four = makeItems(adsWith([{}, {}, {}, {}]))
    const five = makeItems(adsWith([{}, {}, {}, {}, {}]))

    expect(tallySheets(four, 'theme').isSmallSample).toBe(true)
    expect(tallySheets(five, 'theme').isSmallSample).toBe(false)
  })

  it('does not call a market with no item a small sample', () => {
    const tally = tallySheets([], 'theme')

    expect(tally).toMatchObject({ rows: [], total: 0, isSmallSample: false })
  })

  it('compares a row only by its ads, from 5 on, even when videos raise the count', () => {
    const fourAds = makeItems(adsWith([{}, {}, {}, {}]), [{}])
    const fiveAds = makeItems(adsWith([{}, {}, {}, {}, {}]))

    expect(tallySheets(fourAds, 'theme').rows[0]).toMatchObject({ count: 5, isTooFewToCompare: true })
    expect(tallySheets(fiveAds, 'theme').rows[0]).toMatchObject({ count: 5, isTooFewToCompare: false })
  })

  it('marks what was seen once', () => {
    const items = makeItems(adsWith([{}, {}, { theme: hypothesis('rare') }]))

    expect(tallySheets(items, 'theme').rows.map((row) => row.isSeenOnce)).toEqual([false, true])
  })

  it('orders by count and keeps the arrival order on a tie, whatever the likes say', () => {
    const items = makeItems([
      makeTiktokAd({ likes: '1', sheet: makeTiktokContentSheet({ theme: hypothesis('first') }) }),
      makeTiktokAd({ likes: '9 mi', sheet: makeTiktokContentSheet({ theme: hypothesis('second') }) }),
      makeTiktokAd({ sheet: makeTiktokContentSheet({ theme: hypothesis('third') }) }),
      makeTiktokAd({ sheet: makeTiktokContentSheet({ theme: hypothesis('third') }) }),
    ])

    expect(tallySheets(items, 'theme').rows.map((row) => row.label)).toEqual(['third', 'first', 'second'])
  })

  it('counts by any value read from the item, leaving out the items with none', () => {
    const items = makeItems([makeTiktokAd({ advertiser: 'Acme' }), makeTiktokAd({ advertiser: 'Other' })])
    const tally = tallyBy(items, (item) => (item.publisher === 'Acme' ? item.publisher : null))

    expect(countRows(tally.rows)).toEqual([['Acme', 1]])
    expect(tally.total).toBe(1)
  })
})

function tallyInsideThemes(themes: string[]) {
  const base = makeTiktokRoundData()
  const round = makeTiktokRoundData({
    scriptVersion: 2,
    content: { ...base.content, ads: [] },
    tiktokPages: makeInsidePages(
      themes.map((theme) => ({ sheet: makeTiktokContentSheet({ theme: hypothesis(theme) }) })),
    ),
  })

  return tallySheets(listAnnotatedItems(round, TiktokMarket.BRAZIL), 'theme')
}

describe('tally of the videos seen from the inside', () => {
  it('calls 4 items a small sample and 5 not', () => {
    expect(tallyInsideThemes(['minutes', 'minutes', 'minutes', 'minutes'])).toMatchObject({
      total: 4,
      isSmallSample: true,
    })
    expect(tallyInsideThemes(['minutes', 'minutes', 'minutes', 'minutes', 'minutes'])).toMatchObject({
      total: 5,
      isSmallSample: false,
    })
  })

  it('marks what was seen once and never takes the theme of the post', () => {
    const tally = tallyInsideThemes(['minutes', 'minutes', 'deadlines'])

    expect(tally.rows.map((row) => [row.label, row.videoCount, row.adCount, row.isSeenOnce])).toEqual([
      ['minutes', 2, 0, false],
      ['deadlines', 1, 0, true],
    ])
  })
})
