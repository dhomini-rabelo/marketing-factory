import { describe, expect, it } from 'vitest'

import type { TiktokPost } from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listBrandReadings } from '@/pages/channel/tiktok/utils/brand-readings'
import type { ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'
import { countWeeklyPosts } from '@/pages/channel/tiktok/utils/weekly-timeline'

function readMeasuredBrand(brand: string): ProfileReading {
  const found = listBrandReadings(makeMeasuredPages(), []).find((entry) => entry.brand === brand)

  if (!found?.measured) throw new Error(`${brand} was not measured`)

  return found.measured.reading
}

function readPosts(posts: TiktokPost[]): ProfileReading {
  const study = makeTiktokPages({
    pages: [makeTiktokSavedPage({ readAt: '2026-12-24T00:10:00-03:00' })],
    profiles: [makeTiktokProfile({ videoTotal: 100 })],
    posts,
  })
  const [{ measured }] = listBrandReadings(study, [])

  if (measured === null) throw new Error('The profile was not measured')

  return measured.reading
}

function makeProfilePost(date: string, overrides: Partial<TiktokPost> = {}): TiktokPost {
  return makeTiktokPost({ videoId: makeVideoId(date), seenIn: [1], ...overrides })
}

function sumWeeks(weeklyCounts: (number | null)[]): number {
  return weeklyCounts.reduce<number>((total, count) => total + (count ?? 0), 0)
}

describe('weekly timeline', () => {
  it('leaves the weeks before the oldest loaded video unread and counts the others', () => {
    const weeklyCounts = countWeeklyPosts(readMeasuredBrand('tl;dv'))

    expect(weeklyCounts).toHaveLength(52)
    expect(weeklyCounts.slice(0, 29)).toEqual(Array(29).fill(null))
    expect(weeklyCounts.slice(29)).not.toContain(null)
    expect(sumWeeks(weeklyCounts)).toBe(47)
    expect(Math.max(...weeklyCounts.map((count) => count ?? 0))).toBe(7)
    expect(weeklyCounts.slice(-12)).toEqual([1, 1, 0, 2, 3, 1, 3, 1, 2, 2, 7, 1])
  })

  it('gives a number only to the weeks that start after the oldest loaded video', () => {
    const weeklyCounts = countWeeklyPosts(
      readPosts([
        makeProfilePost('2026-12-20T12:00:00-03:00'),
        makeProfilePost('2026-12-10T12:00:00-03:00'),
      ]),
    )

    expect(weeklyCounts.slice(-3)).toEqual([null, null, 1])
  })

  it('has no unread week on a profile read whole', () => {
    const weeklyCounts = countWeeklyPosts(readMeasuredBrand('Otter'))

    expect(weeklyCounts).not.toContain(null)
    expect(sumWeeks(weeklyCounts)).toBe(3)
  })

  it('ends on the eve of the reading and leaves the day of the reading out', () => {
    const weeklyCounts = countWeeklyPosts(
      readPosts([
        makeProfilePost('2026-12-24T00:05:00-03:00'),
        makeProfilePost('2026-12-23T23:00:00-03:00'),
        makeProfilePost('2026-12-17T12:00:00-03:00'),
        makeProfilePost('2026-12-16T12:00:00-03:00'),
        makeProfilePost('2026-12-01T12:00:00-03:00'),
      ]),
    )

    expect(weeklyCounts.slice(-2)).toEqual([1, 2])
  })

  it('reads no week of a partial profile with only pinned videos', () => {
    const weeklyCounts = countWeeklyPosts(
      readPosts([makeProfilePost('2026-12-10T12:00:00-03:00', { pinned: true })]),
    )

    expect(weeklyCounts).toEqual(Array(52).fill(null))
  })

  it('keeps the weeks unchanged when an old video is pinned', () => {
    const recent = [
      makeProfilePost('2026-12-10T12:00:00-03:00'),
      makeProfilePost('2026-10-10T12:00:00-03:00'),
    ]
    const pinned = makeProfilePost('2026-05-01T12:00:00-03:00', { pinned: true })

    expect(countWeeklyPosts(readPosts([...recent, pinned]))).toEqual(
      countWeeklyPosts(readPosts(recent)),
    )
  })
})
