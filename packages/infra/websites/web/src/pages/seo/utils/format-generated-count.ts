import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'

export function formatGeneratedCount(posts: PlannedPost[]): string {
  const generated = posts.filter((post) => post.isGenerated).length

  return `${generated} de ${posts.length} gerados`
}
