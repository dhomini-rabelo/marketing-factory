import { describe, expect, it } from 'vitest'

import {
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  type TiktokPagesStudy,
  type TiktokPost,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listBrandReadings } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  countAccounts,
  LeftOutCause,
  listBrandUgc,
  listDistinctVideos,
  type BrandUgc,
} from '@/pages/channel/tiktok/utils/brand-ugc'
import { PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { toCalendarDate } from '@/pages/channel/tiktok/utils/post-dates'
import { VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

const { YES, NO, UNKNOWN } = TiktokBrandMentionAnswer

const OLDER = makeVideoId('2026-10-05T12:00:00Z')
const NEWER = makeVideoId('2026-12-01T02:00:00Z')
const OTHER = makeVideoId('2026-11-10T12:00:00Z')

function about(brand: string, answer = YES, reason = `fala de ${brand}`) {
  return { brand, about: answer, reason }
}

function creatorPost(videoId: string, overrides: Partial<TiktokPost> = {}): TiktokPost {
  return makeTiktokPost({
    videoId,
    account: 'ana.cria',
    seenIn: [7],
    brandMentions: [about('tl;dv')],
    ...overrides,
  })
}

function search(brand: string | null, item: number, videoIds: string[]) {
  return makeTiktokVideoSearch({ brand, term: brand ?? 'reunião', item, videoIds })
}

function listUgc(overrides: Partial<TiktokPagesStudy>): BrandUgc[] {
  const study = makeTiktokPages({ insideVideos: [], ...overrides })

  return listBrandUgc(study, listBrandReadings(study, []))
}

function idsOf(videos: { post: TiktokPost }[]): string[] {
  return videos.map((video) => video.post.videoId)
}

describe('brand UGC', () => {
  it('describes each video, latest first, with day, country, disclosure and reason', () => {
    const [brand] = listUgc({
      posts: [creatorPost(OLDER), creatorPost(NEWER)],
      searches: [search('tl;dv', 7, [OLDER, NEWER])],
      insideVideos: [makeTiktokInsideVideo({ videoId: NEWER, country: 'US' })],
    })

    expect(brand.key).toBe('item-1')
    expect(brand.reading?.brand).toBe('tl;dv')
    expect(idsOf(brand.videos)).toEqual([NEWER, OLDER])
    expect(toCalendarDate(brand.videos[0].day)).toBe('2026-11-30')
    expect(brand.videos[0].origin).toEqual({
      origin: VideoOrigin.ABROAD,
      country: 'Estados Unidos',
    })
    expect(brand.videos[0].disclosure.status).toBe(PaidDisclosure.NOT_SEEN)
    expect(brand.videos[1].disclosure.status).toBe(PaidDisclosure.NOT_CHECKED)
    expect(brand.videos[0].reason).toBe('fala de tl;dv')
  })

  it('counts a video found by two searches of the brand once', () => {
    const [brand] = listUgc({
      posts: [creatorPost(OLDER)],
      searches: [search('tl;dv', 7, [OLDER]), search('TL;DV ', 8, [OLDER])],
    })

    expect(brand.searches.map((found) => found.item)).toEqual([7, 8])
    expect(idsOf(brand.videos)).toEqual([OLDER])
  })

  it.each([
    ['found by both searches', [OLDER]],
    ['found only by the search of one of them', []],
  ])('counts a video about two brands in both and once overall, %s', (_way, tactiqIds) => {
    const brands = listUgc({
      profiles: [
        makeTiktokProfile(),
        makeTiktokProfile({ item: 2, owner: { brand: 'Tactiq' }, account: 'tactiqhq' }),
      ],
      posts: [creatorPost(OLDER, { brandMentions: [about('tl;dv'), about('Tactiq')] })],
      searches: [search('tl;dv', 7, [OLDER]), search('Tactiq', 8, tactiqIds)],
    })

    expect(brands.map((brand) => idsOf(brand.videos))).toEqual([[OLDER], [OLDER]])
    expect(idsOf(listDistinctVideos(brands, VideoOrigin.UNCONFIRMED))).toEqual([OLDER])
    expect(brands[1].videos[0].reason).toBe('fala de Tactiq')
  })

  it('does not bring a video of another search that is not about the brand', () => {
    const [, tactiq] = listUgc({
      profiles: [
        makeTiktokProfile(),
        makeTiktokProfile({ item: 2, owner: { brand: 'Tactiq' }, account: 'tactiqhq' }),
      ],
      posts: [creatorPost(OLDER, { brandMentions: [about('tl;dv'), about('Tactiq', UNKNOWN)] })],
      searches: [search('tl;dv', 7, [OLDER]), search('Tactiq', 8, [])],
    })

    expect(tactiq.videos).toEqual([])
    expect(tactiq.leftOut).toEqual([])
  })

  it('leaves out own accounts, confirmed or not, and accounts of other brands', () => {
    const [brand] = listUgc({
      profiles: [
        makeTiktokProfile(),
        makeTiktokProfile({
          item: 2,
          account: 'tldv.brasil',
          confirmation: TiktokAccountConfirmation.UNCONFIRMED,
        }),
        makeTiktokProfile({ item: 3, owner: { brand: 'Tactiq' }, account: 'tactiqhq' }),
      ],
      posts: [
        creatorPost(NEWER, { account: 'TLDV.io' }),
        creatorPost(OTHER, { account: 'TlDv.Brasil', brandMentions: [about('tl;dv', NO)] }),
        creatorPost(OLDER, { account: 'TactiqHQ' }),
      ],
      searches: [search('tl;dv', 7, [NEWER, OTHER, OLDER])],
    })

    expect(brand.videos).toEqual([])
    expect(brand.leftOut.map(({ post, cause, reason }) => [post.videoId, cause, reason])).toEqual([
      [NEWER, LeftOutCause.OWN_ACCOUNT, null],
      [OTHER, LeftOutCause.OWN_ACCOUNT, null],
      [OLDER, LeftOutCause.OTHER_BRAND, null],
    ])
  })

  it('leaves out what does not speak of the brand or cannot be told, with the reason', () => {
    const [brand] = listUgc({
      posts: [
        creatorPost(NEWER, { brandMentions: [about('tl;dv', NO, 'lontra de verdade')] }),
        creatorPost(OTHER, { brandMentions: [about('tl;dv', UNKNOWN, 'sem fala')] }),
        creatorPost(OLDER, { brandMentions: undefined }),
      ],
      searches: [search('tl;dv', 7, [NEWER, OTHER, OLDER])],
    })

    expect(brand.videos).toEqual([])
    expect(brand.leftOut.map(({ cause, reason }) => [cause, reason])).toEqual([
      [LeftOutCause.NOT_ABOUT, 'lontra de verdade'],
      [LeftOutCause.UNKNOWN, 'sem fala'],
      [LeftOutCause.UNKNOWN, null],
    ])
  })

  it('ignores posts seen only in a profile or in a category search', () => {
    const [brand] = listUgc({
      posts: [creatorPost(NEWER, { seenIn: [1] }), creatorPost(OLDER)],
      searches: [search(null, 7, [OLDER])],
    })

    expect(brand.searches).toEqual([])
    expect(brand.videos).toEqual([])
    expect(brand.leftOut).toEqual([])
    expect(brand.readDay).toBeNull()
  })

  it('reads a brand without an account', () => {
    const [brand] = listUgc({
      profiles: [
        makeTiktokProfile({
          owner: { brand: 'Fathom' },
          account: undefined,
          confirmation: TiktokAccountConfirmation.NOT_FOUND,
        }),
      ],
      posts: [creatorPost(OLDER, { brandMentions: [about('Fathom')] })],
      searches: [search('Fathom', 7, [OLDER])],
    })

    expect(idsOf(brand.videos)).toEqual([OLDER])
  })

  it('keeps a search that found nothing apart from a brand never searched', () => {
    const [searched, neverSearched] = listUgc({
      profiles: [
        makeTiktokProfile(),
        makeTiktokProfile({ item: 2, owner: { brand: 'Tactiq' }, account: 'tactiqhq' }),
      ],
      posts: [],
      searches: [search('tl;dv', 7, [])],
    })

    expect(searched.searches).toHaveLength(1)
    expect(searched.videos).toEqual([])
    expect(searched.readDay).not.toBeNull()
    expect(neverSearched.searches).toEqual([])
    expect(neverSearched.videos).toEqual([])
  })

  it('takes the reading day in Brasília from the latest search page of the brand', () => {
    const [brand] = listUgc({
      pages: [
        makeTiktokSavedPage({ item: 1, readAt: '2026-12-25T12:00:00-03:00' }),
        makeTiktokSavedPage({ item: 7, readAt: '2026-12-20T12:00:00-03:00' }),
        makeTiktokSavedPage({ item: 8, readAt: '2026-12-23T01:00:00Z' }),
      ],
      searches: [search('tl;dv', 7, []), search('tl;dv', 8, [])],
    })

    expect(brand.readDay === null ? null : toCalendarDate(brand.readDay)).toBe('2026-12-22')
  })

  it('puts a searched brand that is not among the readings at the end', () => {
    const brands = listUgc({
      posts: [creatorPost(OLDER, { brandMentions: [about('Otter.ai')] })],
      searches: [
        search('Otter.ai', 8, [OLDER]),
        search('tl;dv', 7, []),
        search('otter.ai', 9, []),
        search(null, 10, [OLDER]),
      ],
    })

    expect(brands.map((brand) => brand.brand)).toEqual(['tl;dv', 'Otter.ai'])
    expect(brands[1].key).toBe('Otter.ai')
    expect(brands[1].reading).toBeNull()
    expect(brands[1].searches.map((found) => found.item)).toEqual([8, 9])
    expect(idsOf(brands[1].videos)).toEqual([OLDER])
  })

  it('counts accounts ignoring the case', () => {
    const [brand] = listUgc({
      posts: [
        creatorPost(NEWER),
        creatorPost(OTHER, { account: 'Ana.Cria' }),
        creatorPost(OLDER, { account: 'bruno' }),
      ],
      searches: [search('tl;dv', 7, [NEWER, OTHER, OLDER])],
    })

    expect(countAccounts(brand.videos)).toBe(2)
  })

  it('lists the distinct videos of one origin, latest first', () => {
    const brands = listUgc({
      profiles: [
        makeTiktokProfile(),
        makeTiktokProfile({ item: 2, owner: { brand: 'Tactiq' }, account: 'tactiqhq' }),
      ],
      posts: [
        creatorPost(OLDER),
        creatorPost(NEWER, { brandMentions: [about('Tactiq')] }),
        creatorPost(OTHER),
      ],
      searches: [search('tl;dv', 7, [OLDER, OTHER]), search('Tactiq', 8, [NEWER])],
      insideVideos: [
        makeTiktokInsideVideo({ videoId: OLDER }),
        makeTiktokInsideVideo({ videoId: NEWER }),
        makeTiktokInsideVideo({ videoId: OTHER, country: 'US' }),
      ],
    })

    expect(idsOf(listDistinctVideos(brands, VideoOrigin.BRAZIL))).toEqual([NEWER, OLDER])
    expect(idsOf(listDistinctVideos(brands, VideoOrigin.ABROAD))).toEqual([OTHER])
    expect(listDistinctVideos(brands, VideoOrigin.UNCONFIRMED)).toEqual([])
  })
})
