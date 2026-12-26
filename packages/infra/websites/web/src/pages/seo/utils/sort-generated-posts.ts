import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'

export function sortGeneratedPosts(posts: PlannedPost[]): PlannedPost[] {
  return posts
    .filter((post) => post.isGenerated)
    .sort((first, second) => second.date.localeCompare(first.date))
}
