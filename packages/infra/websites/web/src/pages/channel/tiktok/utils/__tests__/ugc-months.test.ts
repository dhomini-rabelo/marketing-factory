import { describe, expect, it } from 'vitest'

import { TiktokBrandMentionAnswer } from '@/api/models/tiktok-round-data'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listBrandReadings } from '@/pages/channel/tiktok/utils/brand-readings'
import { listBrandUgc, type BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { toCalendarDate } from '@/pages/channel/tiktok/utils/post-dates'
import { buildUgcCalendar, countUgcByMonth } from '@/pages/channel/tiktok/utils/ugc-months'

type Video = { instant: string; account?: string }

const SEARCH_ITEM = 7

function listUgc(readAt: string, videos: Video[] = [], brand: string | null = 'tl;dv'): BrandUgc[] {
  const posts = videos.map(({ instant, account = 'ana.cria' }) =>
    makeTiktokPost({
      videoId: makeVideoId(instant),
      account,
      seenIn: [SEARCH_ITEM],
      brandMentions: [{ brand: 'tl;dv', about: TiktokBrandMentionAnswer.YES, reason: 'fala' }],
    }),
  )
  const study = makeTiktokPages({
    pages: [makeTiktokSavedPage({ item: SEARCH_ITEM, readAt })],
    posts,
    searches: [
      makeTiktokVideoSearch({
        brand,
        item: SEARCH_ITEM,
        videoIds: posts.map((post) => post.videoId),
      }),
    ],
    insideVideos: [],
  })

  return listBrandUgc(study, listBrandReadings(study, []))
}

function calendarOf(readAt: string) {
  const calendar = buildUgcCalendar(listUgc(readAt))

  return {
    labels: calendar?.months.map((month) => month.label),
    keys: calendar?.months.map((month) => month.key),
    lastDay: calendar ? toCalendarDate(calendar.lastDay) : null,
  }
}

function countOf(readAt: string, videos: Video[]) {
  const brands = listUgc(readAt, videos)
  const calendar = buildUgcCalendar(brands)

  if (!calendar) throw new Error('calendar expected')

  return countUgcByMonth(brands[0].videos, calendar, brands[0])
}

const NONE = { videos: 0, accounts: 0 }
const ONE = { videos: 1, accounts: 1 }

describe('UGC calendar', () => {
  it('has six months that end on the eve of the reading', () => {
    expect(calendarOf('2026-12-24T10:00:00-03:00')).toEqual({
      labels: ['jul/26', 'ago/26', 'set/26', 'out/26', 'nov/26', 'dez/26'],
      keys: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'],
      lastDay: '2026-12-23',
    })
  })

  it('ends in December when the reading is on January 1st', () => {
    const calendar = calendarOf('2027-01-01T10:00:00-03:00')

    expect(calendar.lastDay).toBe('2026-12-31')
    expect(calendar.labels?.at(-1)).toBe('dez/26')
  })

  it('crosses the year', () => {
    expect(calendarOf('2027-02-10T10:00:00-03:00').labels).toEqual([
      'set/26',
      'out/26',
      'nov/26',
      'dez/26',
      'jan/27',
      'fev/27',
    ])
  })

  it('takes the latest reading among the brand searches', () => {
    const brands = [
      ...listUgc('2026-11-05T10:00:00-03:00'),
      ...listUgc('2026-12-10T10:00:00-03:00'),
    ]
    const calendar = buildUgcCalendar(brands)

    expect(calendar && toCalendarDate(calendar.lastDay)).toBe('2026-12-09')
  })

  it('does not exist without a brand search', () => {
    expect(buildUgcCalendar(listUgc('2026-12-24T10:00:00-03:00', [], null))).toBeNull()
  })
})

describe('UGC by month', () => {
  it('turns the month at midnight in Brasília', () => {
    const counts = countOf('2026-12-24T10:00:00-03:00', [
      { instant: '2026-12-01T02:59:00Z' },
      { instant: '2026-12-01T03:00:00Z' },
    ])

    expect(counts.months.slice(-2)).toEqual([ONE, ONE])
  })

  it('counts the reading month up to the eve and keeps the reading day apart', () => {
    const counts = countOf('2026-12-24T10:00:00-03:00', [
      { instant: '2026-12-23T23:00:00-03:00' },
      { instant: '2026-12-24T00:00:00-03:00' },
    ])

    expect(counts.months.at(-1)).toEqual(ONE)
    expect(counts.fromReadDayOn).toEqual(ONE)
  })

  it('keeps the reading day out of the months when the reading opens a month', () => {
    const counts = countOf('2027-01-01T10:00:00-03:00', [
      { instant: '2027-01-01T08:00:00-03:00' },
    ])

    expect(counts.months).toEqual([NONE, NONE, NONE, NONE, NONE, NONE])
    expect(counts.before).toEqual(NONE)
    expect(counts.fromReadDayOn).toEqual(ONE)
  })

  it('does not collect the months that start after the reading of the brand', () => {
    const [brand] = listUgc('2026-11-30T10:00:00-03:00', [
      { instant: '2026-11-29T12:00:00Z' },
      { instant: '2026-11-30T12:00:00Z' },
    ])
    const calendar = buildUgcCalendar(listUgc('2026-12-24T10:00:00-03:00'))

    if (!calendar) throw new Error('calendar expected')

    const counts = countUgcByMonth(brand.videos, calendar, brand)

    expect(counts.months.slice(-2)).toEqual([ONE, null])
    expect(counts.fromReadDayOn).toEqual(ONE)
  })

  it('collects the month that the reading of the brand only started', () => {
    const [brand] = listUgc('2026-12-02T10:00:00-03:00')
    const calendar = buildUgcCalendar(listUgc('2026-12-24T10:00:00-03:00'))

    if (!calendar) throw new Error('calendar expected')

    expect(countUgcByMonth(brand.videos, calendar, brand).months.at(-1)).toEqual(NONE)
  })

  it('has no zero for a brand without own search', () => {
    const calendar = buildUgcCalendar(listUgc('2026-12-24T10:00:00-03:00'))
    const [brand] = listUgc('2026-12-24T10:00:00-03:00', [{ instant: '2026-10-02T12:00:00Z' }])

    if (!calendar) throw new Error('calendar expected')

    const counts = countUgcByMonth(brand.videos, calendar, { searches: [], readDay: null })

    expect(counts.before).toBeNull()
    expect(counts.months).toEqual([null, null, null, ONE, null, null])
  })

  it('adds up to every video, with distinct accounts in each part', () => {
    const videos = [
      { instant: '2026-05-10T12:00:00Z' },
      { instant: '2026-06-30T12:00:00Z', account: 'bia' },
      { instant: '2026-10-02T12:00:00Z', account: 'ana.cria' },
      { instant: '2026-10-09T12:00:00Z', account: 'Ana.Cria' },
      { instant: '2026-10-20T12:00:00Z', account: 'bia' },
      { instant: '2026-12-24T09:00:00-03:00' },
    ]
    const counts = countOf('2026-12-24T10:00:00-03:00', videos)
    const parts = [counts.before, ...counts.months, counts.fromReadDayOn]

    expect(counts.before).toEqual({ videos: 2, accounts: 2 })
    expect(counts.months[3]).toEqual({ videos: 3, accounts: 2 })
    expect(parts.reduce((total, part) => total + (part?.videos ?? 0), 0)).toBe(videos.length)
  })
})
