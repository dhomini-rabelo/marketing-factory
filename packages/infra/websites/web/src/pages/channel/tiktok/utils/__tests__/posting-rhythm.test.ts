import { describe, expect, it } from 'vitest'

import type { TiktokPost } from '@/api/models/tiktok-round-data'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  MEASURED_ACCOUNTS,
  type MeasuredAccountName,
} from '@/pages/channel/tiktok/utils/__tests__/measured-accounts'
import { toCalendarDate } from '@/pages/channel/tiktok/utils/post-dates'
import { summarizeRhythm, type PostingRhythm } from '@/pages/channel/tiktok/utils/posting-rhythm'
import { readProfile } from '@/pages/channel/tiktok/utils/profile-reading'

const MORNING_READING = '2026-12-24T00:10:00-03:00'
const NIGHT_READING = '2026-12-24T23:50:00-03:00'

type Scenario = { posts: TiktokPost[]; videoTotal?: number; readAt?: string; account?: string }

function summarize(scenario: Scenario): PostingRhythm {
  const study = makeTiktokPages({
    pages: [makeTiktokSavedPage({ readAt: scenario.readAt ?? MORNING_READING })],
    posts: scenario.posts,
  })
  const profile = makeTiktokProfile({
    videoTotal: scenario.videoTotal,
    ...(scenario.account === undefined ? {} : { account: scenario.account }),
  })
  const reading = readProfile(study, profile)

  if (reading === null) throw new Error('The profile has no reading')

  return summarizeRhythm(reading)
}

function summarizeMeasured(account: MeasuredAccountName, readAt = MORNING_READING): PostingRhythm {
  const measured = MEASURED_ACCOUNTS[account]
  const posts = measured.posts.map((post) =>
    makeTiktokPost({
      videoId: post.id,
      account,
      seenIn: [1],
      views: String(post.views),
      pinned: post.isPinned,
    }),
  )

  return summarize({ posts, videoTotal: measured.videoTotal, readAt, account })
}

function makeProfilePost(date: string, overrides: Partial<TiktokPost> = {}): TiktokPost {
  return makeTiktokPost({ videoId: makeVideoId(date), seenIn: [1], ...overrides })
}

function readWindowDates(window: PostingRhythm['last28Days']): string[] {
  return [toCalendarDate(window.firstDay), toCalendarDate(window.lastDay)]
}

function readCounts(rhythm: PostingRhythm): (number | null)[] {
  return [rhythm.last28Days.count, rhythm.last84Days.count]
}

const BEFORE_BOTH_WINDOWS = makeProfilePost('2026-09-30T12:00:00-03:00')

describe('posting rhythm', () => {
  it.each([MORNING_READING, NIGHT_READING])(
    'counts only complete days for the tl;dv read at %s',
    (readAt) => {
      const rhythm = summarizeMeasured('tldv', readAt)

      expect(readWindowDates(rhythm.last28Days)).toEqual(['2026-11-26', '2026-12-23'])
      expect(readWindowDates(rhythm.last84Days)).toEqual(['2026-10-01', '2026-12-23'])
      expect(readCounts(rhythm)).toEqual([12, 24])
      expect(rhythm.weeksWithPost).toBe(11)
      expect(rhythm.postsPerWeek).toBe(2)
    },
  )

  it.each<[MeasuredAccountName, number, number, number, number, number]>([
    ['tldv', 12, 24, 11, 6, 20],
    ['otter', 3, 3, 2, 1, 1050],
    ['meetgeek', 0, 0, 0, 209, 149],
    ['tactiq', 0, 0, 0, 148, 474],
    ['fireflies', 0, 0, 0, 1021, 40],
  ])(
    'matches the measured rhythm of %s',
    (account, last28Days, last84Days, weeksWithPost, daysWithoutPost, pauseDays) => {
      const rhythm = summarizeMeasured(account)

      expect(readCounts(rhythm)).toEqual([last28Days, last84Days])
      expect(rhythm.weeksWithPost).toBe(weeksWithPost)
      expect(rhythm.daysWithoutPost).toBe(daysWithoutPost)
      expect(rhythm.longestPause?.days).toBe(pauseDays)
    },
  )

  it.each([
    ['2026-12-23T23:59:59-03:00', 1, 1],
    ['2026-12-24T00:00:00-03:00', 0, 0],
    ['2026-11-26T00:00:00-03:00', 1, 1],
    ['2026-11-25T23:59:59-03:00', 0, 1],
    ['2026-10-01T00:00:00-03:00', 0, 1],
    ['2026-09-30T23:59:59-03:00', 0, 0],
    ['2026-12-23T22:30:00-03:00', 1, 1],
  ])('places a post of %s in the windows', (date, last28Days, last84Days) => {
    const oldest = makeProfilePost('2026-01-01T12:00:00-03:00')

    const rhythm = summarize({ posts: [makeProfilePost(date), oldest] })

    expect(readCounts(rhythm)).toEqual([last28Days, last84Days])
  })

  it('gives both windows a number when the reading goes past the 84 days', () => {
    const rhythm = summarize({ posts: [BEFORE_BOTH_WINDOWS] })

    expect(readCounts(rhythm)).toEqual([0, 0])
    expect(rhythm.weeksWithPost).toBe(0)
    expect(rhythm.postsPerWeek).toBe(0)
  })

  it('gives only the 28 days a number when the reading stops inside the 84 days', () => {
    const posts = [makeProfilePost('2026-10-01T00:00:00-03:00')]

    const rhythm = summarize({ posts })

    expect(readCounts(rhythm)).toEqual([0, null])
    expect(rhythm.weeksWithPost).toBeNull()
    expect(rhythm.postsPerWeek).toBeNull()
    expect(toCalendarDate(rhythm.readSinceDay ?? 0)).toBe('2026-10-01')
  })

  it('gives no number when the reading stops on the first of the 28 days', () => {
    const posts = [makeProfilePost('2026-11-26T12:00:00-03:00')]

    expect(readCounts(summarize({ posts }))).toEqual([null, null])
    expect(readCounts(summarize({ posts, videoTotal: 1 }))).toEqual([1, 1])
  })

  it('counts an account without videos as zero posts', () => {
    const rhythm = summarize({ posts: [], videoTotal: 0 })

    expect(readCounts(rhythm)).toEqual([0, 0])
    expect(rhythm.weeksWithPost).toBe(0)
    expect(rhythm.lastPost).toBeNull()
    expect(rhythm.daysWithoutPost).toBeNull()
    expect(rhythm.longestPause).toBeNull()
    expect(rhythm.readSinceDay).toBeNull()
  })

  it('has no number when no post was read and the total is unknown', () => {
    const rhythm = summarize({ posts: [] })

    expect(readCounts(rhythm)).toEqual([null, null])
    expect(rhythm.weeksWithPost).toBeNull()
    expect(rhythm.postsPerWeek).toBeNull()
  })

  it('keeps an old pinned post out of the last post, the pause and the coverage', () => {
    const oldPinned = makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true })
    const posts = [oldPinned, makeProfilePost('2026-10-10T12:00:00-03:00')]

    const rhythm = summarize({ posts })

    expect(readCounts(rhythm)).toEqual([0, null])
    expect(rhythm.longestPause).toBeNull()
    expect(toCalendarDate(rhythm.lastPost?.day ?? 0)).toBe('2026-10-10')
    expect(toCalendarDate(rhythm.readSinceDay ?? 0)).toBe('2026-10-10')
  })

  it.each([undefined, 1185])(
    'has no count nor days without post when only pinned posts were read out of %s videos',
    (videoTotal) => {
      const posts = [
        makeProfilePost('2024-06-01T12:00:00-03:00', { pinned: true }),
        makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true }),
      ]

      const rhythm = summarize({ posts, videoTotal })

      expect(readCounts(rhythm)).toEqual([null, null])
      expect(rhythm.weeksWithPost).toBeNull()
      expect(rhythm.postsPerWeek).toBeNull()
      expect(rhythm.daysWithoutPost).toBeNull()
      expect(rhythm.lastPost).toBeNull()
      expect(rhythm.longestPause).toBeNull()
      expect(rhythm.readSinceDay).toBeNull()
    },
  )

  it('counts every pinned post when the whole profile was read and has only them', () => {
    const posts = [
      makeProfilePost('2026-12-10T12:00:00-03:00', { pinned: true }),
      makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true }),
    ]

    const rhythm = summarize({ posts, videoTotal: 2 })

    expect(readCounts(rhythm)).toEqual([1, 1])
    expect(rhythm.weeksWithPost).toBe(1)
    expect(rhythm.daysWithoutPost).toBe(13)
    expect(toCalendarDate(rhythm.readSinceDay ?? 0)).toBe('2024-05-01')
  })

  it('keeps an old pinned post out of the rhythm even when the whole profile was read', () => {
    const posts = [
      makeProfilePost('2026-12-10T12:00:00-03:00'),
      makeProfilePost('2026-12-08T12:00:00-03:00'),
      makeProfilePost('2024-05-01T12:00:00-03:00', { pinned: true }),
    ]

    const rhythm = summarize({ posts, videoTotal: 3 })

    expect(readCounts(rhythm)).toEqual([2, 2])
    expect(rhythm.longestPause?.days).toBe(2)
    expect(toCalendarDate(rhythm.readSinceDay ?? 0)).toBe('2026-12-08')
  })

  it('shows a post of the reading day as the last one without counting it', () => {
    const posts = [makeProfilePost('2026-12-24T00:05:00-03:00'), BEFORE_BOTH_WINDOWS]

    const rhythm = summarize({ posts })

    expect(rhythm.daysWithoutPost).toBe(0)
    expect(toCalendarDate(rhythm.lastPost?.day ?? 0)).toBe('2026-12-24')
    expect(readCounts(rhythm)).toEqual([0, 0])
  })

  it('does not let a post seen only in a search change the coverage', () => {
    const posts = [
      makeProfilePost('2026-12-10T12:00:00-03:00'),
      makeProfilePost('2025-01-01T12:00:00-03:00', { seenIn: [7] }),
    ]

    expect(readCounts(summarize({ posts }))).toEqual([null, null])
  })

  it('measures the longest pause in whole periods of 24 hours', () => {
    const posts = [
      makeProfilePost('2026-12-20T11:00:00-03:00'),
      makeProfilePost('2026-12-10T12:00:00-03:00'),
      makeProfilePost('2026-12-08T12:00:00-03:00'),
    ]

    const rhythm = summarize({ posts })

    expect(rhythm.longestPause).toEqual({
      days: 9,
      startedAt: Date.parse('2026-12-10T12:00:00-03:00') / 1000,
      endedAt: Date.parse('2026-12-20T11:00:00-03:00') / 1000,
    })
  })
})
