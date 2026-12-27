import { describe, expect, it } from 'vitest'

import type { TiktokPost } from '@/api/models/tiktok-round-data'
import {
  makeTiktokPost,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  MEASURED_ACCOUNTS,
  type MeasuredAccountName,
} from '@/pages/channel/tiktok/utils/__tests__/measured-accounts'
import { compareViews, isStillReceivingViews } from '@/pages/channel/tiktok/utils/view-comparison'

function makeViewedPosts(amounts: number[]): TiktokPost[] {
  return amounts.map((amount, index) =>
    makeTiktokPost({
      videoId: makeVideoId('2026-12-01T12:00:00-03:00', index + 1),
      views: String(amount),
    }),
  )
}

function listMeasuredPosts(account: MeasuredAccountName): TiktokPost[] {
  return MEASURED_ACCOUNTS[account].posts.map((post) =>
    makeTiktokPost({
      videoId: post.id,
      account,
      views: String(post.views),
      pinned: post.isPinned,
    }),
  )
}

const WEEK_OLD_POST_DATE = '2026-12-17T12:00:00-03:00'

describe('view comparison', () => {
  it.each<[MeasuredAccountName, number, number, number]>([
    ['tldv', 48, 2970, 11],
    ['meetgeek', 64, 331.5, 4],
    ['tactiq', 66, 798.5, 16],
    ['fireflies', 10, 928.5, 0],
  ])('matches the measured median of %s', (account, measuredTotal, median, aboveNormalTotal) => {
    const comparison = compareViews(listMeasuredPosts(account))

    expect(comparison.measuredTotal).toBe(measuredTotal)
    expect(comparison.median).toBe(median)
    expect(comparison.aboveNormalIds).toHaveLength(aboveNormalTotal)
    expect(comparison.isTooFewToCompare).toBe(false)
  })

  it('keeps the median of the five videos of the Otter without comparing them', () => {
    const comparison = compareViews(listMeasuredPosts('otter'))

    expect(comparison.median).toBe(165)
    expect(comparison.isTooFewToCompare).toBe(true)
    expect(comparison.aboveNormalIds).toEqual([])
  })

  it('does not mark anything with 9 videos', () => {
    const posts = makeViewedPosts([100, 100, 100, 100, 100, 100, 100, 100, 900])

    const comparison = compareViews(posts)

    expect(comparison.isTooFewToCompare).toBe(true)
    expect(comparison.aboveNormalIds).toEqual([])
  })

  it('marks from 3 times the median with 10 videos', () => {
    const posts = makeViewedPosts([100, 100, 100, 100, 100, 100, 100, 100, 300, 299])

    const comparison = compareViews(posts)

    expect(comparison.median).toBe(100)
    expect(comparison.isTooFewToCompare).toBe(false)
    expect(comparison.aboveNormalIds).toEqual([posts[8].videoId])
  })

  it('leaves a video without views out of the median and counts it apart', () => {
    const withoutViews = makeTiktokPost({ views: { missing: 'sem número' } })
    const posts = [...makeViewedPosts([1, 2, 3, 4, 5, 6, 7, 8, 9]), withoutViews]

    const comparison = compareViews(posts)

    expect(comparison.median).toBe(5)
    expect(comparison.measuredTotal).toBe(9)
    expect(comparison.withoutViewsTotal).toBe(1)
    expect(comparison.isTooFewToCompare).toBe(true)
  })

  it('keeps the three most viewed videos written with mil and mi in the median', () => {
    const lower = [100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
    const texts = [...lower.map(String), '137,2 mil', '1,2\u00a0mi', '45,1 mil']
    const posts = texts.map((views, index) =>
      makeTiktokPost({ videoId: makeVideoId('2026-12-01T12:00:00-03:00', index + 1), views }),
    )

    const comparison = compareViews(posts)

    expect(comparison.measuredTotal).toBe(13)
    expect(comparison.withoutViewsTotal).toBe(0)
    expect(comparison.median).toBe(700)
    expect(comparison.aboveNormalIds).toEqual(posts.slice(-3).map((post) => post.videoId))
  })

  it('has no median without any view', () => {
    const comparison = compareViews([])

    expect(comparison.median).toBeNull()
    expect(comparison.aboveNormalIds).toEqual([])
  })
})

describe('posts still receiving views', () => {
  it.each([
    ['2026-12-24T11:00:00-03:00', true],
    ['2026-12-24T12:00:00-03:00', false],
  ])('tells for a reading at %s whether the post is under 7 days old', (readAt, isRecent) => {
    const post = makeTiktokPost({ videoId: makeVideoId(WEEK_OLD_POST_DATE), viewsItem: 1 })
    const pages = [makeTiktokSavedPage({ readAt })]

    expect(isStillReceivingViews(pages, post)).toBe(isRecent)
  })

  it.each([
    [7, false],
    [1, true],
  ])('uses the reading of item %s where the views were taken', (viewsItem, isRecent) => {
    const post = makeTiktokPost({
      videoId: makeVideoId('2026-12-20T12:00:00-03:00'),
      seenIn: [1, 7],
      viewsItem,
    })
    const pages = [
      makeTiktokSavedPage({ item: 1, readAt: '2026-12-24T12:00:00-03:00' }),
      makeTiktokSavedPage({ item: 7, readAt: '2026-12-28T12:00:00-03:00' }),
    ]

    expect(isStillReceivingViews(pages, post)).toBe(isRecent)
  })

  it('does not warn about a post without the item of its views', () => {
    const post = makeTiktokPost({ viewsItem: undefined })

    expect(isStillReceivingViews([makeTiktokSavedPage()], post)).toBe(false)
  })

  it('does not warn when the page of the views was not saved', () => {
    const post = makeTiktokPost({ viewsItem: 7 })

    expect(isStillReceivingViews([makeTiktokSavedPage()], post)).toBe(false)
  })
})
