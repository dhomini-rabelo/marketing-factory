import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import { findCrowdedItems } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/find-crowded-items'
import { InstagramOpeningType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { describe, expect, it } from 'vitest'

const subject = 'avisar que a reunião está sendo gravada'

function makeVideos({
  brands = ['Fathom', 'Fathom', 'Fireflies', 'Otter', 'tl;dv'],
  timesNormal = 1,
  openingType = InstagramOpeningType.QUESTION,
  narrowSubjects = null,
}: {
  brands?: string[]
  timesNormal?: number
  openingType?: InstagramOpeningType
  narrowSubjects?: string[] | null
} = {}) {
  return brands.map((name, index) =>
    makeInstagramComparablePost({
      post: { code: `video-${index}` },
      reading: { openingType, narrowSubjects },
      brand: { competitorId: name, name },
      timesNormal,
    }),
  )
}

describe('findCrowdedItems', () => {
  it('finds an opening and a subject used by 4 brands with typical result of 1', () => {
    const items = findCrowdedItems(makeVideos({ narrowSubjects: [subject] }))
    const shared = {
      brands: ['Fathom', 'Fireflies', 'Otter', 'tl;dv'],
      videos: ['video-0', 'video-1', 'video-2', 'video-3', 'video-4'],
      typicalTimesNormal: 1,
    }

    expect(items).toEqual([
      { kind: 'subject', name: subject, ...shared },
      { kind: 'opening', name: InstagramOpeningType.QUESTION, ...shared },
    ])
  })

  it.each([
    ['3 brands', { brands: ['Fathom', 'Fathom', 'Fathom', 'Otter', 'tl;dv'] }],
    ['typical result of 1.01', { timesNormal: 1.01 }],
    ['4 videos', { brands: ['Fathom', 'Fireflies', 'Otter', 'tl;dv'] }],
  ])('finds nothing with %s', (_, input) => {
    expect(findCrowdedItems(makeVideos(input))).toEqual([])
  })

  it('never takes the opening "other" as crowded', () => {
    expect(findCrowdedItems(makeVideos({ openingType: InstagramOpeningType.OTHER }))).toEqual([])
  })

  it('never takes a whole topic as crowded', () => {
    const items = findCrowdedItems(
      makeVideos({ openingType: InstagramOpeningType.OTHER, narrowSubjects: ['vendas'] }),
    )

    expect(items).toEqual([])
  })

  it('counts only the videos of brands that have a comparable result', () => {
    const videos = makeVideos()
    const creator = makeInstagramComparablePost({ timesNormal: 9 })
    const recent = makeInstagramComparablePost({ brand: { competitorId: 'jamie', name: 'Jamie' } })

    expect(findCrowdedItems([...videos, creator, recent])).toEqual([
      expect.objectContaining({ brands: ['Fathom', 'Fireflies', 'Otter', 'tl;dv'] }),
    ])
  })
})
