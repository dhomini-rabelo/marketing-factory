import { describe, expect, it } from 'vitest'

import { TiktokBrandMentionAnswer } from '@/api/models/tiktok-round-data'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listBrandReadings } from '@/pages/channel/tiktok/utils/brand-readings'
import { listBrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { listRepeatCreators } from '@/pages/channel/tiktok/utils/repeat-creators'

type Video = { brand: string; account: string; date: string }

function repeatsOf(videos: Video[]) {
  const posts = videos.map(({ brand, account, date }) =>
    makeTiktokPost({
      videoId: makeVideoId(`${date}T12:00:00Z`),
      account,
      brandMentions: [{ brand, about: TiktokBrandMentionAnswer.YES, reason: 'fala' }],
    }),
  )
  const brands = [...new Set(videos.map((video) => video.brand))]
  const study = makeTiktokPages({
    profiles: [],
    posts,
    searches: brands.map((brand) =>
      makeTiktokVideoSearch({
        brand,
        term: brand,
        videoIds: posts
          .filter((post) => post.brandMentions?.[0].brand === brand)
          .map((post) => post.videoId),
      }),
    ),
    insideVideos: [],
  })

  return listRepeatCreators(listBrandUgc(study, listBrandReadings(study, []))).map(
    ({ brand, account, videos: repeated }) => ({
      brand,
      account,
      videos: repeated.length,
    }),
  )
}

describe('repeat creators', () => {
  it('joins the two spellings of one account, with the latest one on screen', () => {
    expect(
      repeatsOf([
        { brand: 'tl;dv', account: 'ana.cria', date: '2026-10-01' },
        { brand: 'tl;dv', account: 'Ana.Cria', date: '2026-11-01' },
      ]),
    ).toEqual([{ brand: 'tl;dv', account: 'Ana.Cria', videos: 2 }])
  })

  it('does not take one video about each of two brands as repetition', () => {
    expect(
      repeatsOf([
        { brand: 'tl;dv', account: 'ana.cria', date: '2026-10-01' },
        { brand: 'Fathom', account: 'ana.cria', date: '2026-11-01' },
      ]),
    ).toEqual([])
  })

  it('lists more videos first and then the newest video', () => {
    expect(
      repeatsOf([
        { brand: 'tl;dv', account: 'old', date: '2026-08-01' },
        { brand: 'tl;dv', account: 'old', date: '2026-08-02' },
        { brand: 'tl;dv', account: 'many', date: '2026-07-01' },
        { brand: 'tl;dv', account: 'many', date: '2026-07-02' },
        { brand: 'tl;dv', account: 'many', date: '2026-07-03' },
        { brand: 'Fathom', account: 'new', date: '2026-09-01' },
        { brand: 'Fathom', account: 'new', date: '2026-12-01' },
      ]).map((creator) => creator.account),
    ).toEqual(['many', 'new', 'old'])
  })

  it('gives each brand of the same account its own row', () => {
    const videos = ['tl;dv', 'Fathom'].flatMap((brand, position) => [
      { brand, account: 'ana.cria', date: `2026-1${position}-01` },
      { brand, account: 'ana.cria', date: `2026-1${position}-02` },
    ])

    expect(repeatsOf(videos).map((creator) => creator.brand)).toEqual(['Fathom', 'tl;dv'])
  })
})
