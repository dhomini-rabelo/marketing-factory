import type { LinkedinPost } from '@/api/models/linkedin-competitor'
import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'

export function findPostByUrl(entries: CompetitorEntry[], url: string | null): LinkedinPost | null {
  if (!url) return null
  const posts = entries.flatMap((entry) => entry.data.posts)
  return posts.find((post) => post.url === url) ?? null
}
