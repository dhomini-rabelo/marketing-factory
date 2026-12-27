import { describe, expect, it } from 'vitest'

import { TiktokCallToAction, TiktokMarket, TiktokStatementKind } from '@/api/models/tiktok-round-data'
import {
  makeTiktokInsideVideo,
  makeTiktokRoundData,
  makeTiktokSavedPage,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { makeInsidePages, makeInsideVideoId } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'
import {
  countUnconfirmedInside,
  isMoreSavedThanLiked,
  listInsideItems,
  listInsideVideos,
} from '@/pages/channel/tiktok/utils/inside-videos'
import { PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

function makeRoundWithOrigins() {
  return makeTiktokRoundData({
    scriptVersion: 2,
    tiktokPages: makeInsidePages([
      { country: 'BR' },
      { country: 'Portugal' },
      { country: { missing: 'a página não diz' } },
      { country: 'Brasil' },
    ]),
  })
}

describe('videos seen from the inside', () => {
  it('reads each video as an annotated item, proved by its saved page', () => {
    const study = makeInsidePages([{ item: 26, country: 'BR', paidLabelSeen: true }])
    study.pages = [makeTiktokSavedPage({ item: 26, readAt: '2026-12-24T01:00:00Z' })]
    const [reading] = listInsideVideos(study)

    expect(reading.inside).toBe(study.insideVideos[0])
    expect(reading.post).toBe(study.posts[0])
    expect(reading.origin).toEqual({ origin: VideoOrigin.BRAZIL, country: 'Brasil' })
    expect(reading.disclosure.status).toBe(PaidDisclosure.DECLARED)
    expect(reading.item).toEqual({
      id: 'inside-26',
      source: 'video',
      publisher: '@creator1',
      opening: 'Ainda anotando à mão?',
      callToAction: TiktokCallToAction.FREE_TRIAL,
      sheet: study.insideVideos[0].sheet,
      views: '1,2 mil',
      likes: null,
      clickRank: null,
      evidence: {
        origin: 'annotation',
        kind: TiktokStatementKind.FACT,
        tool: 'TikTok',
        queryNumber: 26,
        collectedAt: '2026-12-23',
        url: study.posts[0].url,
        example: false,
      },
    })
  })

  it('counts a repeated video once, keeping the smallest item', () => {
    const videoId = makeInsideVideoId(1)
    const study = makeInsidePages([
      { videoId, item: 30 },
      { videoId, item: 27 },
    ])

    expect(listInsideVideos(study).map((reading) => reading.item.id)).toEqual(['inside-27'])
  })

  it('orders by saves, largest first, leaving the videos without the number last', () => {
    const study = makeInsidePages([
      { item: 25, saves: { missing: 'não aparece' } },
      { item: 26, saves: '900' },
      { item: 27, saves: '1,2 mil' },
    ])

    expect(listInsideVideos(study).map((reading) => reading.inside.item)).toEqual([27, 26, 25])
  })

  it('never mixes the markets and leaves the unconfirmed country out of both', () => {
    const round = makeRoundWithOrigins()
    const brazil = listInsideItems(round, TiktokMarket.BRAZIL)
    const abroad = listInsideItems(round, TiktokMarket.ABROAD)

    expect(brazil.map((item) => [item.publisher, item.market])).toEqual([
      ['@creator1', TiktokMarket.BRAZIL],
      ['@creator4', TiktokMarket.BRAZIL],
    ])
    expect(abroad.map((item) => [item.publisher, item.market])).toEqual([['@creator2', TiktokMarket.ABROAD]])
    expect(countUnconfirmedInside(round)).toBe(1)
  })

  it('has nothing to list in a round without the second script', () => {
    const round = makeTiktokRoundData()

    expect(listInsideItems(round, TiktokMarket.BRAZIL)).toEqual([])
    expect(countUnconfirmedInside(round)).toBe(0)
  })

  it.each([
    ['4.126', '4,1K', false],
    ['4,1K', '4.050', false],
    ['1,2 mil', '1.150', false],
    ['4.200', '4,1K', true],
    ['4,2K', '4,1K', true],
    ['4,1K', '3.995', true],
    ['4,1K', '4,1K', false],
    ['1,1M', '1.050.000', false],
    ['5K', '3.995', true],
    ['5K', '4.500', false],
  ])('claims %s saves over %s likes only beyond what the short number hides: %s', (saves, likes, expected) => {
    expect(isMoreSavedThanLiked(makeTiktokInsideVideo({ saves, likes }))).toBe(expected)
  })

  it('tells when a video was saved more than liked, only with both numbers', () => {
    expect(isMoreSavedThanLiked(makeTiktokInsideVideo({ saves: '4.126', likes: '3.995' }))).toBe(true)
    expect(isMoreSavedThanLiked(makeTiktokInsideVideo({ saves: '15', likes: '120' }))).toBe(false)
    expect(isMoreSavedThanLiked(makeTiktokInsideVideo({ saves: '15', likes: '15' }))).toBe(false)
    expect(isMoreSavedThanLiked(makeTiktokInsideVideo({ saves: '15', likes: { missing: 'oculto' } }))).toBe(false)
  })
})
