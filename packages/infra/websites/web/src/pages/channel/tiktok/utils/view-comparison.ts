import type { TiktokPost, TiktokSavedPage } from '@/api/models/tiktok-round-data'
import {
  readInstantSeconds,
  readPostSeconds,
  SECONDS_PER_DAY,
} from '@/pages/channel/tiktok/utils/post-dates'
import { readViews } from '@/pages/channel/tiktok/utils/post-views'
import { findPageReadAt } from '@/pages/channel/tiktok/utils/profile-reading'

export type ViewComparison = {
  median: number | null
  measuredTotal: number
  withoutViewsTotal: number
  isTooFewToCompare: boolean
  aboveNormalIds: string[]
}

const MINIMUM_MEASURED_POSTS = 10
const ABOVE_NORMAL_MULTIPLE = 3
const SECONDS_STILL_RECEIVING_VIEWS = 7 * SECONDS_PER_DAY

function findMedian(amounts: number[]): number | null {
  if (amounts.length === 0) return null

  const ascending = [...amounts].sort((left, right) => left - right)
  const lowerMiddle = ascending[Math.floor((ascending.length - 1) / 2)]
  const upperMiddle = ascending[Math.floor(ascending.length / 2)]

  return (lowerMiddle + upperMiddle) / 2
}

export function compareViews(posts: TiktokPost[]): ViewComparison {
  const measured = posts.flatMap((post) => {
    const count = readViews(post.views)

    return count === null ? [] : [{ videoId: post.videoId, amount: count.amount }]
  })
  const median = findMedian(measured.map((entry) => entry.amount))
  const isTooFewToCompare = measured.length < MINIMUM_MEASURED_POSTS
  const canCompare = median !== null && !isTooFewToCompare

  return {
    median,
    measuredTotal: measured.length,
    withoutViewsTotal: posts.length - measured.length,
    isTooFewToCompare,
    aboveNormalIds: canCompare
      ? measured
          .filter((entry) => entry.amount >= ABOVE_NORMAL_MULTIPLE * median)
          .map((entry) => entry.videoId)
      : [],
  }
}

export function isStillReceivingViews(pages: TiktokSavedPage[], post: TiktokPost): boolean {
  if (post.viewsItem === undefined) return false

  const readAt = findPageReadAt(pages, post.viewsItem)

  if (readAt === null) return false

  const age = readInstantSeconds(readAt) - readPostSeconds(post.videoId)

  return age < SECONDS_STILL_RECEIVING_VIEWS
}
