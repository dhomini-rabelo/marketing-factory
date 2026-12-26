import { describe, expect, it } from 'vitest'

import { TiktokMarket, TiktokMediaFormat, TiktokVideoType } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokCompetitorAd,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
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

  it('describes the format by the media and, when there is one, the video type', () => {
    const video = makeTiktokContentSheet()
    const image = makeTiktokContentSheet({ mediaFormat: TiktokMediaFormat.IMAGE, videoType: null })
    const written = makeTiktokContentSheet({ videoType: { other: 'entrevista' } })

    expect(describeFormat({ sheet: video })).toBe(`vídeo, ${TiktokVideoType.DEMONSTRATION}`)
    expect(describeFormat({ sheet: image })).toBe('imagem')
    expect(describeFormat({ sheet: written })).toBe('vídeo, entrevista')
  })
})
