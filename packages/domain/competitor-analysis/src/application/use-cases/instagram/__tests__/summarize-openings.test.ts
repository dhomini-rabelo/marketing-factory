import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import { summarizeOpenings } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/summarize-openings'
import { InstagramOpeningType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { describe, expect, it } from 'vitest'

const tldv = { competitorId: 'tldv', name: 'tl;dv' }
const fathom = { competitorId: 'fathom', name: 'Fathom' }

describe('summarizeOpenings', () => {
  it('splits the videos of each opening into brands, creators and companies', () => {
    const openings = summarizeOpenings([
      makeInstagramComparablePost({ post: { code: 'brand' }, brand: tldv }),
      makeInstagramComparablePost({ post: { code: 'creator' } }),
      makeInstagramComparablePost({ post: { code: 'company' }, group: 'company' }),
    ])

    expect(openings.rows).toEqual([
      expect.objectContaining({
        openingType: InstagramOpeningType.QUESTION,
        brands: ['brand'],
        creators: ['creator'],
        companies: ['company'],
      }),
    ])
  })

  it('lists only the openings in use, in the order of the closed list', () => {
    const openings = summarizeOpenings([
      makeInstagramComparablePost({ reading: { openingType: InstagramOpeningType.OTHER } }),
      makeInstagramComparablePost({
        reading: { openingType: InstagramOpeningType.SCENE_OR_JOKE },
      }),
    ])

    expect(openings.rows.map((row) => row.openingType)).toEqual([
      InstagramOpeningType.SCENE_OR_JOKE,
      InstagramOpeningType.OTHER,
    ])
  })

  it('counts as unclassified a video without account type or without a listed opening', () => {
    const openings = summarizeOpenings([
      makeInstagramComparablePost({ group: null }),
      makeInstagramComparablePost({ reading: { openingType: 'problema' } }),
      makeInstagramComparablePost({ reading: { openingType: null } }),
      makeInstagramComparablePost({ isWatchedVideo: false, group: null }),
    ])

    expect(openings).toEqual({ rows: [], unclassifiedVideos: 3 })
  })

  it('counts the videos of each competitor', () => {
    const openings = summarizeOpenings([
      makeInstagramComparablePost({ brand: fathom }),
      makeInstagramComparablePost({ brand: tldv }),
      makeInstagramComparablePost({ brand: tldv }),
      makeInstagramComparablePost(),
    ])

    expect(openings.rows[0].byBrand).toEqual([
      { ...tldv, count: 2 },
      { ...fathom, count: 1 },
    ])
  })

  it('takes three examples with a first sentence, by times normal and then by views', () => {
    const makeExample = (
      code: string,
      timesNormal: number | null,
      publicPageViews: number,
      firstSentence: string | null = `Frase ${code}`,
    ) =>
      makeInstagramComparablePost({
        post: { code, link: `https://instagram.com/reel/${code}`, account: 'conta' },
        facts: { firstSentence, publicPageViews },
        timesNormal,
      })

    const openings = summarizeOpenings([
      makeExample('fewer-views', null, 10),
      makeExample('more-views', null, 500),
      makeExample('silent', 9, 900, null),
      makeExample('normal', 1, 20),
      makeExample('best', 4, 30),
    ])

    expect(openings.rows[0].examples.map((example) => example.code)).toEqual([
      'best',
      'normal',
      'more-views',
    ])
    expect(openings.rows[0].examples[0]).toEqual({
      code: 'best',
      link: 'https://instagram.com/reel/best',
      account: 'conta',
      firstSentence: 'Frase best',
    })
  })
})
