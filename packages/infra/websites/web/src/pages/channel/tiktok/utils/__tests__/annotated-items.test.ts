import { describe, expect, it } from 'vitest'

import { TiktokMarket, TiktokMediaFormat, TiktokVideoType } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokCompetitorAd,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { makeInsidePages } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'
import {
  describeFormat,
  listAdItems,
  listAnnotatedItems,
  listVideoItems,
} from '@/pages/channel/tiktok/utils/annotated-items'

function makeRoundWithBothMarkets() {
  const base = makeTiktokRoundData()

  return makeTiktokRoundData({
    content: {
      ...base.content,
      ads: [
        makeTiktokAd({ id: 'brazil-ad', advertiser: 'Acme' }),
        makeTiktokAd({ id: 'abroad-ad', market: TiktokMarket.ABROAD }),
      ],
    },
    competitors: { ...base.competitors, ads: [makeTiktokCompetitorAd({ id: 'european-ad' })] },
    creators: {
      ...base.creators,
      fromTool: [
        makeTiktokCreator({ handle: '@teacher' }),
        makeTiktokCreator({ handle: '@abroad', market: TiktokMarket.ABROAD }),
      ],
    },
  })
}

function makeSavedPagesRound() {
  return makeTiktokRoundData({
    ...makeRoundWithBothMarkets(),
    scriptVersion: 2,
    tiktokPages: makeInsidePages([{ country: 'BR' }, { country: 'BR' }, { country: 'BR' }, { country: 'Portugal' }]),
  })
}

describe('annotated items', () => {
  it('lists the ads of one market only, naming the advertiser as the publisher', () => {
    const items = listAdItems(makeRoundWithBothMarkets(), TiktokMarket.BRAZIL)

    expect(items).toMatchObject([
      { id: 'brazil-ad', source: 'ad', market: TiktokMarket.BRAZIL, publisher: 'Acme', views: null },
    ])
  })

  it('lists the creator videos of one market, with no likes or click rank', () => {
    const items = listVideoItems(makeRoundWithBothMarkets(), TiktokMarket.BRAZIL)

    expect(items).toMatchObject([
      { source: 'video', publisher: '@teacher', views: '5 mil', likes: null, clickRank: null },
    ])
    expect(items).toHaveLength(1)
  })

  it('leaves the European ads of the competitors out of the counted items', () => {
    const round = makeRoundWithBothMarkets()
    const ids = [TiktokMarket.BRAZIL, TiktokMarket.ABROAD].flatMap((market) =>
      listAnnotatedItems(round, market).map((item) => item.id),
    )

    expect(ids).toHaveLength(4)
    expect(ids).not.toContain('european-ad')
  })

  it('counts the ads and the videos seen from the inside in a round of saved pages', () => {
    const base = makeSavedPagesRound()
    const ads = [makeTiktokAd({ id: 'first-ad' }), makeTiktokAd({ id: 'second-ad' })]
    const items = listAnnotatedItems({ ...base, content: { ...base.content, ads } }, TiktokMarket.BRAZIL)

    expect(items).toHaveLength(5)
    expect(items.filter((item) => item.source === 'ad')).toHaveLength(2)
    expect(items.filter((item) => item.source === 'video')).toHaveLength(3)
  })

  it('takes the videos of the saved pages instead of the creator videos of the old tools', () => {
    const round = makeSavedPagesRound()

    const abroad = listAnnotatedItems(round, TiktokMarket.ABROAD).filter((item) => item.source === 'video')

    expect(abroad.map((item) => item.publisher)).toEqual(['@creator4'])
    expect(listAnnotatedItems(round, TiktokMarket.BRAZIL).map((item) => item.publisher)).not.toContain('@teacher')
    expect(listAnnotatedItems(makeRoundWithBothMarkets(), TiktokMarket.BRAZIL).map((item) => item.publisher)).toContain(
      '@teacher',
    )
    expect(listVideoItems(round, TiktokMarket.BRAZIL)).toMatchObject([{ publisher: '@teacher' }])
  })

  it('describes the format by the media and, when there is one, the video type', () => {
    const video = makeTiktokContentSheet()
    const image = makeTiktokContentSheet({ mediaFormat: TiktokMediaFormat.IMAGE, videoType: null })
    const written = makeTiktokContentSheet({ videoType: { other: 'entrevista' } })

    expect(describeFormat({ sheet: video })).toBe(`vídeo, ${TiktokVideoType.DEMONSTRATION}`)
    expect(describeFormat({ sheet: image })).toBe('imagem')
    expect(describeFormat({ sheet: written })).toBe('vídeo, entrevista')
  })
})
