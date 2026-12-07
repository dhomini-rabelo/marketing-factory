import type { SeoCompetitor } from '@/api/models/seo'
import { readSampleItems } from '@/pages/seo/utils/seo-items'

export const RECENT_POSTS_WINDOW_DAYS = 90

const MILLISECONDS_PER_DAY = 86_400_000
const DATE_LENGTH = 10

export type RecentCompetitorPost = {
  competitorName: string
  title: string
  url: string
  pageTypeLabel: string
  publishedAt: string
}

type SelectRecentPostsInput = {
  competitors: SeoCompetitor[]
  collectedAt: string
}

function countDaysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to.slice(0, DATE_LENGTH)) - Date.parse(from.slice(0, DATE_LENGTH))) / MILLISECONDS_PER_DAY)
}

export function selectRecentPosts({ competitors, collectedAt }: SelectRecentPostsInput) {
  const posts: RecentCompetitorPost[] = []
  let undatedCount = 0

  for (const competitor of competitors) {
    for (const item of readSampleItems(competitor.items)) {
      if (!item.publishedAt) {
        undatedCount += 1
        continue
      }
      const days = countDaysBetween(item.publishedAt, collectedAt)
      if (days < 0 || days > RECENT_POSTS_WINDOW_DAYS) continue
      posts.push({
        competitorName: competitor.name,
        title: item.title,
        url: item.url,
        pageTypeLabel: item.pageTypeLabel,
        publishedAt: item.publishedAt,
      })
    }
  }

  posts.sort(
    (first, second) =>
      second.publishedAt.localeCompare(first.publishedAt) || first.competitorName.localeCompare(second.competitorName),
  )

  return { posts, undatedCount }
}
