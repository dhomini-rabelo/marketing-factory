import { useRef } from 'react'
import type { XRepresentativePost } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XShowAllPostsButton } from '@/pages/x/components/common/x-show-all-posts-button'
import { useXCappedPosts } from '@/pages/x/hooks/use-x-capped-posts'
import { formatXDate } from '@/pages/x/utils/format-x-date'

type XPersonalPostsProps = {
  name: string
  posts: XRepresentativePost[]
  isCapped: boolean
}

export function XPersonalPosts({ name, posts, isCapped }: XPersonalPostsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const {
    state: { visibleItems, isCollapsed },
    actions: { showAll },
  } = useXCappedPosts(ref, posts, (post) => post.url, isCapped)

  return (
    <div ref={ref} className="grid gap-1.5">
      <ul aria-label={`Posts pessoais de ${name}`} className="grid gap-1.5">
        {visibleItems.map((post) => (
          <li key={post.url} data-capped-post tabIndex={-1} className="border-t border-line pt-1.5">
            <p>Post pessoal, sem texto guardado</p>
            <p className="text-xs text-ink-2">{formatXDate(post.publishedAt)}</p>
            <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
            <p className="text-xs">
              <XExternalLink href={post.url}>Abrir no X</XExternalLink>
            </p>
          </li>
        ))}
      </ul>
      {isCollapsed && <XShowAllPostsButton total={posts.length} onClick={showAll} />}
    </div>
  )
}
