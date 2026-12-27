import type { DatedPost, ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'

export type WeekSpan = { firstDay: number; lastDay: number }

const TIMELINE_WEEKS = 52
const DAYS_PER_WEEK = 7

export function findWeekSpan(readDay: number, index: number): WeekSpan {
  const lastDay = readDay - 1 - DAYS_PER_WEEK * (TIMELINE_WEEKS - 1 - index)

  return { firstDay: lastDay - DAYS_PER_WEEK + 1, lastDay }
}

function countWeek(posts: DatedPost[], { firstDay, lastDay }: WeekSpan): number {
  return posts.filter((dated) => dated.day >= firstDay && dated.day <= lastDay).length
}

export function countWeeklyPosts(reading: ProfileReading): (number | null)[] {
  const oldestUnpinned = reading.countedPosts.filter((dated) => !dated.post.pinned).at(-1)
  const oldestReadDay = oldestUnpinned?.day ?? Infinity

  return Array.from({ length: TIMELINE_WEEKS }, (_, index) => {
    const week = findWeekSpan(reading.readDay, index)
    const isRead = reading.isWholeProfileRead || oldestReadDay < week.firstDay

    return isRead ? countWeek(reading.countedPosts, week) : null
  })
}
