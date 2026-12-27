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
    const { crowded } = findCrowdedItems(makeVideos({ narrowSubjects: [subject] }))
    const shared = {
      brands: ['Fathom', 'Fireflies', 'Otter', 'tl;dv'],
      videos: ['video-0', 'video-1', 'video-2', 'video-3', 'video-4'],
      typicalTimesNormal: 1,
    }

    expect(crowded).toEqual([
      { kind: 'subject', name: subject, ...shared },
      { kind: 'opening', name: InstagramOpeningType.QUESTION, ...shared },
    ])
  })

  it.each([
    ['3 brands', { brands: ['Fathom', 'Fathom', 'Fathom', 'Otter', 'tl;dv'] }],
    ['typical result of 1.01', { timesNormal: 1.01 }],
    ['4 videos', { brands: ['Fathom', 'Fireflies', 'Otter', 'tl;dv'] }],
  ])('finds nothing with %s', (_, input) => {
    expect(findCrowdedItems(makeVideos(input)).crowded).toEqual([])
  })

  it('never takes the opening "other" as crowded', () => {
    const videos = makeVideos({ openingType: InstagramOpeningType.OTHER })

    expect(findCrowdedItems(videos).crowded).toEqual([])
  })

  it('never takes a whole topic as crowded', () => {
    const videos = makeVideos({
      openingType: InstagramOpeningType.OTHER,
      narrowSubjects: ['vendas'],
    })

    expect(findCrowdedItems(videos).crowded).toEqual([])
  })

  it('counts the brands of every post and the result of comparable videos only', () => {
    const creator = makeInstagramComparablePost({ timesNormal: 9 })
    const recent = makeInstagramComparablePost({
      post: { code: 'recent' },
      brand: { competitorId: 'jamie', name: 'Jamie' },
    })

    const { crowded } = findCrowdedItems([...makeVideos(), creator, recent])

    expect(crowded).toEqual([
      {
        kind: 'opening',
        name: InstagramOpeningType.QUESTION,
        brands: ['Fathom', 'Fireflies', 'Jamie', 'Otter', 'tl;dv'],
        videos: ['video-0', 'video-1', 'video-2', 'video-3', 'video-4'],
        typicalTimesNormal: 1,
      },
    ])
  })

  it('counts as undecided the items of 4 brands with fewer than 5 comparable videos', () => {
    const videos = makeVideos({
      brands: ['Fathom', 'Fireflies', 'Otter', 'tl;dv'],
      narrowSubjects: [subject],
    })

    expect(findCrowdedItems(videos).crowdedCoverage).toEqual({
      comparableVideos: 4,
      withSubject: 4,
      withOpening: 4,
      undecided: 2,
    })
  })

  it('does not count as undecided an item with 5 comparable videos or only 3 brands', () => {
    const slow = makeVideos({ timesNormal: 2 })
    const fewBrands = makeVideos({ brands: ['Fathom', 'Fireflies', 'Otter'] })

    expect(findCrowdedItems(slow).crowdedCoverage.undecided).toBe(0)
    expect(findCrowdedItems(fewBrands).crowdedCoverage.undecided).toBe(0)
  })

  it('says how many comparable brand videos have a subject and a valid opening', () => {
    const brand = { competitorId: 'otter', name: 'Otter' }
    const video = (overrides: Parameters<typeof makeInstagramComparablePost>[0]) =>
      makeInstagramComparablePost({ brand, timesNormal: 1, ...overrides })

    const { crowdedCoverage } = findCrowdedItems([
      video({ reading: { openingType: null, narrowSubjects: null } }),
      video({ reading: { openingType: 'problema', narrowSubjects: [] } }),
      video({ reading: { narrowSubjects: null }, isWatchedVideo: false }),
      video({ reading: { narrowSubjects: null } }),
      video({ timesNormal: null }),
      makeInstagramComparablePost({ timesNormal: 1 }),
    ])

    expect(crowdedCoverage).toEqual({
      comparableVideos: 4,
      withSubject: 1,
      withOpening: 1,
      undecided: 0,
    })
  })
})
