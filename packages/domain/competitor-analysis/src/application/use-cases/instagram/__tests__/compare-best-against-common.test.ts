import { describe, expect, it } from 'vitest'
import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import { compareBestAgainstCommon } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/compare-best-against-common'
import type { InstagramCharacteristic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import type { InstagramComparablePost } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { InstagramWhoAppears } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const fathom = { competitorId: 'fathom', name: 'Fathom' }
const tldv = { competitorId: 'tldv', name: 'tl;dv' }

type Overrides = Parameters<typeof makeInstagramComparablePost>[0]

function videos(count: number, overrides: Overrides = {}) {
  return Array.from({ length: count }, () =>
    makeInstagramComparablePost({ brand: fathom, timesNormal: 1, ...overrides }),
  )
}

function readCharacteristic(
  posts: InstagramComparablePost[],
  characteristic: InstagramCharacteristic,
) {
  return compareBestAgainstCommon(posts).characteristics.find(
    (comparison) => comparison.characteristic === characteristic,
  )!
}

function codes(posts: InstagramComparablePost[]) {
  return posts.map(({ post }) => post.code)
}

describe('compareBestAgainstCommon', () => {
  it('splits best from common at twice the normal', () => {
    const best = videos(1, { timesNormal: 2 })
    const common = videos(1, { timesNormal: 1.99 })

    const comparison = compareBestAgainstCommon([...best, ...common])

    expect(comparison.best).toEqual(codes(best))
    expect(comparison.common).toEqual(codes(common))
  })

  it('counts only watched videos of brands and shows both totals', () => {
    const comparable = videos(1)
    const notComparable = videos(1, { timesNormal: null })
    const withoutFile = videos(1, { isWatchedVideo: false })
    const creator = videos(1, { brand: null, timesNormal: 9 })

    const comparison = compareBestAgainstCommon([
      ...comparable,
      ...notComparable,
      ...withoutFile,
      ...creator,
    ])

    expect(comparison).toMatchObject({
      watchedBrandVideos: 2,
      comparableBrandVideos: 1,
      best: [],
      common: codes(comparable),
    })
  })

  it('lists the five characteristics with the options that have videos', () => {
    const comparison = compareBestAgainstCommon(videos(1))

    expect(
      comparison.characteristics.map(({ characteristic, options }) => [
        characteristic,
        options.map(({ option }) => option),
      ]),
    ).toEqual([
      ['opening', ['pergunta']],
      ['duration', ['31-to-60']],
      ['who-appears', ['one-person']],
      ['speech-or-text', ['speech-and-text']],
      ['ending', ['free-trial']],
    ])
  })

  it.each([
    [15, 'up-to-15'],
    [16, '16-to-30'],
    [30, '16-to-30'],
    [31, '31-to-60'],
    [60, '31-to-60'],
    [61, 'over-60'],
  ])('puts %s seconds in %s', (durationSeconds, option) => {
    const comparison = readCharacteristic(videos(1, { facts: { durationSeconds } }), 'duration')

    expect(comparison.options.map((entry) => entry.option)).toEqual([option])
  })

  it('leaves unclassified videos out of the totals of the characteristic', () => {
    const classified = videos(1)
    const unclassified = videos(1, {
      reading: { openingType: 'abertura antiga', whoAppears: null },
      facts: { durationSeconds: null },
    })
    const posts = [...classified, ...unclassified]

    for (const characteristic of ['opening', 'who-appears', 'duration'] as const) {
      expect(readCharacteristic(posts, characteristic).common).toEqual(codes(classified))
    }
  })

  it('compares each option between best and common', () => {
    const alone = { reading: { whoAppears: InstagramWhoAppears.ONE_PERSON } }
    const nobody = { reading: { whoAppears: InstagramWhoAppears.NOBODY } }
    const best = [
      ...videos(3, { ...alone, timesNormal: 3 }),
      ...videos(2, { ...alone, brand: tldv, timesNormal: 3 }),
    ]
    const common = videos(5, nobody)

    const comparison = readCharacteristic([...best, ...common], 'who-appears')

    expect(comparison.options).toEqual([
      {
        option: 'one-person',
        videos: codes(best),
        best: codes(best),
        common: [],
        typicalTimesNormal: 3,
        verdict: 'more',
        dominantBrand: { name: 'Fathom', count: 3, total: 5 },
      },
      {
        option: 'nobody',
        videos: codes(common),
        best: [],
        common: codes(common),
        typicalTimesNormal: 1,
        verdict: 'no-clear-difference',
        dominantBrand: { name: 'Fathom', count: 5, total: 5 },
      },
    ])
  })

  it('counts two accounts of the same brand once', () => {
    const best = [
      ...videos(3, { timesNormal: 3, post: { account: 'fathom.ai' } }),
      ...videos(2, { timesNormal: 3, post: { account: 'fathom.br' } }),
    ]
    const common = videos(5, { reading: { whoAppears: InstagramWhoAppears.NOBODY } })

    const [option] = readCharacteristic([...best, ...common], 'who-appears').options

    expect(option.verdict).toBe('no-clear-difference')
  })

  it('names the brand that owns more than half of an option', () => {
    const posts = [...videos(9, { brand: tldv }), ...videos(5)]

    const [option] = readCharacteristic(posts, 'ending').options

    expect(option.dominantBrand).toEqual({ name: 'tl;dv', count: 9, total: 14 })
  })

  it.each([
    ['half of the option', [...videos(3), ...videos(3, { brand: tldv })]],
    ['an option with four videos', videos(4)],
  ])('names no brand for %s', (_, posts) => {
    expect(readCharacteristic(posts, 'ending').options[0].dominantBrand).toBeNull()
  })
})
