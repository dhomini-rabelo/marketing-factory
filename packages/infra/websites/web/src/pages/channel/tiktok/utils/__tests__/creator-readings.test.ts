import { describe, expect, it } from 'vitest'

import {
  TiktokBrandMentionAnswer,
  TiktokMarket,
  type TiktokCreator,
  type TiktokPagesStudy,
  type TiktokPost,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokCreator,
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokRoundData,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { measureProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  countBrazilCreators,
  hasBrazilCreator,
  listCreatorReadings,
} from '@/pages/channel/tiktok/utils/creator-readings'
import { toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import { PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

const OLDEST = makeVideoId('2026-11-01T12:00:00Z')
const OLDER = makeVideoId('2026-11-10T12:00:00Z')
const NEWER = makeVideoId('2026-12-01T12:00:00Z')
const NEWEST = makeVideoId('2026-12-10T12:00:00Z')

function makeMention(brand: string, about = TiktokBrandMentionAnswer.YES) {
  return { brand, about, reason: 'reason' }
}

function makeCreatorPost(
  account: string,
  videoId: string,
  overrides: Partial<TiktokPost> = {},
): TiktokPost {
  return makeTiktokPost({ account, videoId, seenIn: [7], brandMentions: [], ...overrides })
}

function makeCreatorProfile(account: string, item: number, followers?: string) {
  return makeTiktokProfile({ item, account, followers, owner: { creator: true } })
}

function makeStudy(overrides: Partial<TiktokPagesStudy> = {}): TiktokPagesStudy {
  return makeTiktokPages({
    pages: [1, 2, 3, 4, 5, 7, 8, 25].map((item) => makeTiktokSavedPage({ item })),
    profiles: [],
    posts: [],
    searches: [],
    insideVideos: [],
    ...overrides,
  })
}

function readCreators(study: TiktokPagesStudy, fromTool: TiktokCreator[] = []) {
  const base = makeTiktokRoundData()
  const data = makeTiktokRoundData({
    scriptVersion: 2,
    tiktokPages: study,
    creators: { ...base.creators, fromTool },
  })

  return listCreatorReadings(data, study)
}

describe('creator readings', () => {
  it('lists creator profiles, noted accounts and brand search accounts once each', () => {
    const study = makeStudy({
      profiles: [makeCreatorProfile('Ana', 1)],
      posts: [
        makeCreatorPost('bruno', NEWER, { brandMentions: [makeMention('tl;dv')] }),
        makeCreatorPost('Carla', OLDER, { brandMentions: [makeMention('tl;dv')] }),
        makeCreatorPost('ana', OLDEST, { brandMentions: [makeMention('tl;dv')] }),
        makeCreatorPost('unsure', NEWEST, {
          brandMentions: [makeMention('tl;dv', TiktokBrandMentionAnswer.UNKNOWN)],
        }),
      ],
      searches: [makeTiktokVideoSearch({ videoIds: [NEWER, OLDER, OLDEST, NEWEST] })],
    })
    const ana = makeTiktokCreator({ handle: '@ANA' })
    const bruno = makeTiktokCreator({ handle: '@Bruno' })
    const dora = makeTiktokCreator({ handle: '@Dora' })

    const creators = readCreators(study, [ana, bruno, dora])

    expect(creators.map((creator) => [creator.key, creator.account])).toEqual([
      ['ana', 'Ana'],
      ['bruno', 'bruno'],
      ['carla', 'Carla'],
      ['dora', 'Dora'],
    ])
    expect(creators.map((creator) => creator.note)).toEqual([ana, bruno, null, dora])
    expect(creators[0].profile).toBe(study.profiles[0])
    expect(creators[1].profile).toBeNull()
    expect(creators[1].measured).toBeNull()
  })

  it('never lists the account of a brand profile', () => {
    const study = makeStudy({
      profiles: [makeTiktokProfile({ item: 1, owner: { brand: 'tl;dv' }, account: 'tldv.io' })],
      posts: [
        makeCreatorPost('TLDV.io', NEWER, { brandMentions: [makeMention('tl;dv')] }),
      ],
      searches: [makeTiktokVideoSearch({ videoIds: [NEWER] })],
    })

    expect(readCreators(study, [makeTiktokCreator({ handle: '@tldv.IO' })])).toEqual([])
  })

  it('leaves the category only account out of the list but counts it in Brazil', () => {
    const study = makeStudy({
      posts: [makeCreatorPost('ana', NEWER, { brandMentions: [makeMention('tl;dv')] })],
      searches: [makeTiktokVideoSearch({ brand: null, term: 'meeting notes', videoIds: [NEWER] })],
      insideVideos: [makeTiktokInsideVideo({ videoId: NEWER })],
    })

    expect(readCreators(study)).toEqual([])
    expect(countBrazilCreators(study)).toEqual({ total: 1, terms: ['meeting notes'] })
  })

  it('describes each video found in a search or opened, newest first', () => {
    const study = makeStudy({
      profiles: [makeCreatorProfile('ana', 1)],
      posts: [
        makeCreatorPost('ana', OLDER, { brandMentions: [makeMention('Otter')] }),
        makeCreatorPost('ana', NEWER),
        makeCreatorPost('ana', NEWEST, { seenIn: [1], brandMentions: [makeMention('Tactiq')] }),
        makeCreatorPost('ana', OLDEST, {
          seenIn: [1],
          brandMentions: [
            makeMention('otter '),
            makeMention('Fathom', TiktokBrandMentionAnswer.NO),
          ],
        }),
      ],
      searches: [
        makeTiktokVideoSearch({ item: 8, term: 'ata', brand: null, videoIds: [OLDER] }),
        makeTiktokVideoSearch({ item: 7, term: 'Otter', brand: 'Otter', videoIds: [OLDER] }),
      ],
      insideVideos: [makeTiktokInsideVideo({ videoId: NEWER, paidLabelSeen: true })],
    })

    const [ana] = readCreators(study)

    expect(ana.videos.map((video) => video.post.videoId)).toEqual([NEWER, OLDER])
    expect(ana.videos[0]).toMatchObject({
      inside: study.insideVideos[0],
      origin: { origin: VideoOrigin.BRAZIL, country: 'Brasil' },
      disclosure: { status: PaidDisclosure.DECLARED, hashtag: null },
      brands: [],
      terms: [],
      day: toBrazilDay(Date.parse('2026-12-01T12:00:00Z') / 1000),
    })
    expect(ana.videos[1]).toMatchObject({
      inside: null,
      brands: ['Otter'],
      terms: ['Otter', 'ata'],
    })
    expect(ana.brands).toEqual(['Tactiq', 'Otter'])
  })

  it.each([
    {
      priority: 'speaks of a brand and was opened',
      withBrand: [OLDEST, OLDER],
      opened: [OLDEST, NEWER],
      expected: OLDEST,
    },
    {
      priority: 'speaks of a brand',
      withBrand: [OLDEST, OLDER],
      opened: [NEWER],
      expected: OLDER,
    },
    { priority: 'was opened', withBrand: [], opened: [OLDEST, OLDER], expected: OLDER },
    { priority: 'is the newest', withBrand: [], opened: [], expected: NEWEST },
  ])('picks as lead the video that $priority', ({ withBrand, opened, expected }) => {
    const videoIds = [OLDEST, OLDER, NEWER, NEWEST]
    const study = makeStudy({
      profiles: [makeCreatorProfile('ana', 1)],
      posts: videoIds.map((videoId) =>
        makeCreatorPost('ana', videoId, {
          brandMentions: withBrand.includes(videoId) ? [makeMention('Otter')] : [],
        }),
      ),
      searches: [makeTiktokVideoSearch({ videoIds })],
      insideVideos: opened.map((videoId) => makeTiktokInsideVideo({ videoId })),
    })

    const [ana] = readCreators(study)

    expect(ana.leadVideo?.post.videoId).toBe(expected)
  })

  it('takes the country from the newest video that has one, never from the noted market', () => {
    const study = makeStudy({
      posts: [
        makeCreatorPost('ana', OLDER),
        makeCreatorPost('ana', NEWER),
        makeCreatorPost('ana', NEWEST),
        makeCreatorPost('bruno', OLDEST),
      ],
      searches: [makeTiktokVideoSearch({ videoIds: [OLDEST, OLDER, NEWER, NEWEST] })],
      insideVideos: [
        makeTiktokInsideVideo({ videoId: OLDER, country: 'BR' }),
        makeTiktokInsideVideo({ videoId: NEWER, country: 'Portugal' }),
        makeTiktokInsideVideo({ videoId: NEWEST, country: { missing: 'not shown' } }),
      ],
    })
    const notes = ['@ana', '@bruno'].map((handle) =>
      makeTiktokCreator({ handle, market: TiktokMarket.BRAZIL, country: 'Brasil' }),
    )

    const [ana, bruno] = readCreators(study, notes)

    expect(ana.origin).toEqual({ origin: VideoOrigin.ABROAD, country: 'Portugal' })
    expect(bruno.origin).toEqual({ origin: VideoOrigin.UNCONFIRMED, country: null })
    expect(bruno.leadVideo?.post.videoId).toBe(OLDEST)
  })

  it('orders measured accounts first, then followers, then the name', () => {
    const study = makeStudy({
      profiles: [
        makeCreatorProfile('zeca', 1),
        makeCreatorProfile('bia', 2, '900'),
        makeCreatorProfile('caio', 3, '12 mil'),
        makeCreatorProfile('ana', 4),
        makeCreatorProfile('unread', 99, '5 mi'),
      ],
    })

    const creators = readCreators(study, [makeTiktokCreator({ handle: '@duda' })])

    expect(creators.map((creator) => creator.account)).toEqual([
      'caio',
      'bia',
      'ana',
      'zeca',
      'unread',
      'duda',
    ])
    expect(creators.map((creator) => creator.measured !== null)).toEqual([
      true,
      true,
      true,
      true,
      false,
      false,
    ])
  })

  it('measures the rhythm the same way as the brand profiles', () => {
    const study = makeStudy({
      profiles: [makeCreatorProfile('ana', 1)],
      posts: [OLDEST, OLDER, NEWER].map((videoId) =>
        makeCreatorPost('ana', videoId, { seenIn: [1] }),
      ),
    })

    const [ana] = readCreators(study)

    expect(ana.measured).toEqual(measureProfile(study, study.profiles[0]))
    expect(ana.measured?.reading.posts).toHaveLength(3)
    expect(ana.videos).toEqual([])
    expect(ana.leadVideo).toBeNull()
  })
})

describe('brazil creators count', () => {
  it('counts each account once, without brand accounts or other countries', () => {
    const videoIds = [OLDEST, OLDER, NEWER, NEWEST]
    const study = makeStudy({
      profiles: [makeTiktokProfile({ item: 1, owner: { brand: 'tl;dv' }, account: 'tldv.io' })],
      posts: [
        makeCreatorPost('Ana', OLDEST),
        makeCreatorPost('ana', OLDER),
        makeCreatorPost('tldv.io', NEWER),
        makeCreatorPost('john', NEWEST),
      ],
      searches: [
        makeTiktokVideoSearch({ item: 8, term: 'ata', brand: null, videoIds }),
        makeTiktokVideoSearch({ item: 7, term: 'tl;dv', videoIds: [OLDEST] }),
        makeTiktokVideoSearch({ item: 9, term: 'notes', brand: null, videoIds: [NEWEST] }),
      ],
      insideVideos: videoIds.map((videoId) =>
        makeTiktokInsideVideo({ videoId, country: videoId === NEWEST ? 'US' : 'BR' }),
      ),
    })

    expect(countBrazilCreators(study)).toEqual({ total: 1, terms: ['tl;dv', 'ata'] })
  })

  it.each([
    { found: 'brand search', brand: 'tl;dv' },
    { found: 'category search', brand: null },
  ])('never counts an account shown abroad, found in a $found', ({ brand }) => {
    const study = makeStudy({
      posts: [
        makeCreatorPost('ana', OLDER, { brandMentions: [makeMention('tl;dv')] }),
        makeCreatorPost('ana', NEWER, { brandMentions: [makeMention('tl;dv')] }),
      ],
      searches: [makeTiktokVideoSearch({ brand, videoIds: [OLDER, NEWER] })],
      insideVideos: [
        makeTiktokInsideVideo({ videoId: OLDER, country: 'BR' }),
        makeTiktokInsideVideo({ videoId: NEWER, country: 'Portugal' }),
      ],
    })

    expect(countBrazilCreators(study)).toEqual({ total: 0, terms: [] })
    expect(readCreators(study).map((creator) => creator.origin.origin)).toEqual(
      brand === null ? [] : [VideoOrigin.ABROAD],
    )
  })

  it('takes the country from an opened video and the terms from the searches that brought the account', () => {
    const study = makeStudy({
      posts: [makeCreatorPost('ana', OLDER), makeCreatorPost('ana', NEWER, { seenIn: [1] })],
      searches: [makeTiktokVideoSearch({ brand: null, term: 'ata', videoIds: [OLDER] })],
      insideVideos: [
        makeTiktokInsideVideo({ videoId: OLDER, country: 'US' }),
        makeTiktokInsideVideo({ videoId: NEWER, country: 'BR' }),
      ],
    })

    expect(countBrazilCreators(study)).toEqual({ total: 1, terms: ['ata'] })
  })

  it('has no count without a saved search', () => {
    expect(countBrazilCreators(makeStudy())).toBeNull()
  })

  it('counts zero when the saved search has no video', () => {
    const study = makeStudy({ searches: [makeTiktokVideoSearch({ videoIds: [] })] })

    expect(countBrazilCreators(study)).toEqual({ total: 0, terms: [] })
  })
})

describe('whether there is a creator from Brazil', () => {
  const { creators } = makeTiktokRoundData()
  const noted = [makeTiktokCreator({ handle: '@ana', market: TiktokMarket.BRAZIL })]

  it('ignores the market written in a round with saved pages', () => {
    const study = makeStudy({
      profiles: [makeCreatorProfile('ana', 1)],
      posts: [makeCreatorPost('ana', NEWEST)],
      insideVideos: [makeTiktokInsideVideo({ videoId: NEWEST, country: 'PT' })],
    })
    const data = makeTiktokRoundData({
      scriptVersion: 2,
      tiktokPages: study,
      creators: { ...creators, fromTool: noted },
    })

    expect(hasBrazilCreator(data)).toBe(false)
  })

  it('reads the written market in a round without saved pages', () => {
    const data = makeTiktokRoundData({ creators: { ...creators, fromTool: noted } })

    expect(hasBrazilCreator(data)).toBe(true)
  })
})
