import type { DatedPost, ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'

const TIMELINE_WEEKS = 52
const DAYS_PER_WEEK = 7

function countWeek(posts: DatedPost[], lastDay: number): number {
  const firstDay = lastDay - DAYS_PER_WEEK + 1

  return posts.filter((dated) => dated.day >= firstDay && dated.day <= lastDay).length
}

export function countWeeklyPosts(reading: ProfileReading): (number | null)[] {
  const oldestUnpinned = reading.countedPosts.filter((dated) => !dated.post.pinned).at(-1)
  const oldestReadDay = oldestUnpinned?.day ?? Infinity

  return Array.from({ length: TIMELINE_WEEKS }, (_, index) => {
    const lastDay = reading.readDay - 1 - DAYS_PER_WEEK * (TIMELINE_WEEKS - 1 - index)
    const isRead = reading.isWholeProfileRead || lastDay >= oldestReadDay

    return isRead ? countWeek(reading.countedPosts, lastDay) : null
  })
}
