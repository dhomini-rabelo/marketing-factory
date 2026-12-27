import { describe, expect, it } from 'vitest'

import { TiktokAccountConfirmation, type TiktokPost } from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  listBrandReadings,
  type BrandReading,
  type MeasuredProfile,
} from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describeMedian,
  describePeriod,
  describeStillness,
  describeUnmeasured,
  describeUnreadWindow,
  UNCONFIRMED_ACCOUNT,
} from '@/pages/channel/tiktok/utils/describe-readings'

function findMeasuredBrand(brand: string): MeasuredProfile {
  const found = listBrandReadings(makeMeasuredPages(), []).find((entry) => entry.brand === brand)

  if (!found?.measured) throw new Error(`${brand} was not measured`)

  return found.measured
}

function measurePosts(posts: TiktokPost[]): MeasuredProfile {
  const study = makeTiktokPages({
    pages: [makeTiktokSavedPage({ readAt: '2026-12-24T00:10:00-03:00' })],
    profiles: [makeTiktokProfile({ videoTotal: 100 })],
    posts,
  })
  const [{ measured }] = listBrandReadings(study, [])

  if (measured === null) throw new Error('The profile was not measured')

  return measured
}

function makeProfilePost(date: string, overrides: Partial<TiktokPost> = {}): TiktokPost {
  return makeTiktokPost({ videoId: makeVideoId(date), seenIn: [1], ...overrides })
}

describe('reading descriptions', () => {
  it('names an account that could not be confirmed', () => {
    expect(UNCONFIRMED_ACCOUNT).toBe('conta não confirmada')
  })

  it('tells an account not found apart from a profile that was not saved', () => {
    const notFound: BrandReading = {
      key: 'item-6',
      brand: 'Fathom',
      profile: makeTiktokProfile({ confirmation: TiktokAccountConfirmation.NOT_FOUND }),
      measured: null,
    }
    const notSaved: BrandReading = { ...notFound, profile: null }

    expect(describeUnmeasured(notFound)).toBe('conta não encontrada')
    expect(describeUnmeasured(notSaved)).toBe('não coletado: perfil não salvo')
    expect(describeUnmeasured({ ...notFound, profile: makeTiktokProfile() })).toBe(
      'não coletado: perfil não salvo',
    )
  })

  it('says that no video was read', () => {
    expect(describeUnreadWindow(measurePosts([]).reading)).toBe('nenhum vídeo lido')
  })

  it('claims no last post, pause or coverage when only pinned videos were read', () => {
    const { reading, rhythm } = measurePosts([
      makeProfilePost('2026-12-10T12:00:00-03:00', { pinned: true }),
      makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true }),
    ])

    expect(describeUnreadWindow(reading)).toBe('só vídeos fixados lidos')
    expect([rhythm.lastPost, rhythm.longestPause, rhythm.readSinceDay]).toEqual([null, null, null])
  })

  it('dates the coverage by the oldest video that is not pinned', () => {
    const { reading } = measurePosts([
      makeProfilePost('2026-12-10T12:00:00-03:00'),
      makeProfilePost('2026-10-10T12:00:00-03:00'),
      makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true }),
    ])

    expect(describeUnreadWindow(reading)).toBe('lido desde 10/10')
  })

  it('says since when a brand stopped posting', () => {
    expect(describeStillness(findMeasuredBrand('MeetGeek').rhythm)).toBe(
      '0 posts em 84 dias, último em 28/05, parada há 209 dias',
    )
  })

  it('adds the year when the last post is from another year than the reading', () => {
    expect(describeStillness(findMeasuredBrand('Fireflies').rhythm)).toBe(
      '0 posts em 84 dias, último em 07/03/2024, parada há 1.021 dias',
    )
  })

  it('takes the year of the reading, not of the eve, on a reading of the first day of the year', () => {
    const { rhythm } = findMeasuredBrand('MeetGeek')
    const readOnNewYear = { firstDay: 20_735, lastDay: 20_818, count: 0 }

    expect(describeStillness({ ...rhythm, last84Days: readOnNewYear })).toBe(
      '0 posts em 84 dias, último em 28/05/2026, parada há 209 dias',
    )
  })

  it('writes one day in the singular and only the count without a last post', () => {
    const { rhythm } = findMeasuredBrand('MeetGeek')

    expect(describeStillness({ ...rhythm, daysWithoutPost: 1 })).toBe(
      '0 posts em 84 dias, último em 28/05, parada há 1 dia',
    )
    expect(describeStillness({ ...rhythm, lastPost: null })).toBe('0 posts em 84 dias')
    expect(describeStillness({ ...rhythm, daysWithoutPost: null })).toBe('0 posts em 84 dias')
  })

  it('writes the period of a window with both years', () => {
    expect(describePeriod(findMeasuredBrand('tl;dv').rhythm.last84Days)).toBe(
      'de 01/10/2026 a 23/12/2026',
    )
  })

  it.each([
    [['326', '337'], '331,5'],
    [['137.2K'], 'cerca de 137.200'],
    [[], 'sem dado'],
  ])('describes the median of the views %j as %s', (views, description) => {
    const posts = views.map((count) => makeTiktokPost({ views: count }))

    expect(describeMedian(posts)).toBe(description)
  })

  it('writes "cerca de" when only one of the views came rounded', () => {
    const posts = ['1000', '2000', '137.2K'].map((views) => makeTiktokPost({ views }))

    expect(describeMedian(posts)).toBe('cerca de 2.000')
  })
})
