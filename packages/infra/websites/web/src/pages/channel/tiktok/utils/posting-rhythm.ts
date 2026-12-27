import { SECONDS_PER_DAY } from '@/pages/channel/tiktok/utils/post-dates'
import type { DatedPost, ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'

export type PostWindow = { firstDay: number; lastDay: number; count: number | null }

export type PostingRhythm = {
  last28Days: PostWindow
  last84Days: PostWindow
  postsPerWeek: number | null
  weeksWithPost: number | null
  lastPost: DatedPost | null
  daysWithoutPost: number | null
  longestPause: { days: number; startedAt: number; endedAt: number } | null
  readSinceDay: number | null
}

const SHORT_WINDOW_DAYS = 28
const LONG_WINDOW_DAYS = 84
const DAYS_PER_WEEK = 7
const LONG_WINDOW_WEEKS = LONG_WINDOW_DAYS / DAYS_PER_WEEK

function isInside(dated: DatedPost, window: { firstDay: number; lastDay: number }): boolean {
  return dated.day >= window.firstDay && dated.day <= window.lastDay
}

function isUnpinned(dated: DatedPost): boolean {
  return !dated.post.pinned
}

function measureWindow(reading: ProfileReading, days: number): PostWindow {
  const window = { firstDay: reading.readDay - days, lastDay: reading.readDay - 1 }
  const doesReachBeforeWindow = reading.countedPosts.some(
    (dated) => isUnpinned(dated) && dated.day < window.firstDay,
  )
  const isCovered = reading.isWholeProfileRead || doesReachBeforeWindow

  return {
    ...window,
    count: isCovered
      ? reading.countedPosts.filter((dated) => isInside(dated, window)).length
      : null,
  }
}

function countWeeksWithPost(reading: ProfileReading, window: PostWindow): number {
  const weeks = reading.countedPosts
    .filter((dated) => isInside(dated, window))
    .map((dated) => Math.floor((window.lastDay - dated.day) / DAYS_PER_WEEK))

  return new Set(weeks).size
}

function findLongestPause(latestFirst: DatedPost[]): PostingRhythm['longestPause'] {
  const pauses = latestFirst.slice(1).map((older, index) => {
    const newer = latestFirst[index]

    return {
      days: Math.floor((newer.publishedAt - older.publishedAt) / SECONDS_PER_DAY),
      startedAt: older.publishedAt,
      endedAt: newer.publishedAt,
    }
  })

  return pauses.sort((left, right) => right.days - left.days)[0] ?? null
}

export function summarizeRhythm(reading: ProfileReading): PostingRhythm {
  const last28Days = measureWindow(reading, SHORT_WINDOW_DAYS)
  const last84Days = measureWindow(reading, LONG_WINDOW_DAYS)
  const isLongWindowCovered = last84Days.count !== null
  const isLastPostKnown = reading.isWholeProfileRead || reading.countedPosts.some(isUnpinned)
  const orderedPosts = isLastPostKnown ? reading.countedPosts : []
  const lastPost = orderedPosts[0] ?? null

  return {
    last28Days,
    last84Days,
    postsPerWeek: last84Days.count === null ? null : last84Days.count / LONG_WINDOW_WEEKS,
    weeksWithPost: isLongWindowCovered ? countWeeksWithPost(reading, last84Days) : null,
    lastPost,
    daysWithoutPost: lastPost === null ? null : Math.max(0, reading.readDay - 1 - lastPost.day),
    longestPause: findLongestPause(orderedPosts),
    readSinceDay: orderedPosts.at(-1)?.day ?? null,
  }
}
