import type { XPost } from '@/api/models/x-competitor'
import { XCompactPost } from '@/pages/x/components/competitor/performance/x-compact-post'

type XCompactPostListProps = {
  posts: XPost[]
}

export function XCompactPostList({ posts }: XCompactPostListProps) {
  return (
    <ol className="grid gap-2.5">
      {posts.map((post) => (
        <li key={post.url}>
          <XCompactPost post={post} />
        </li>
      ))}
    </ol>
  )
}
