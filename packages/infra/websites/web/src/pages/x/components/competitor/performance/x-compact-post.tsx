import type { XPost } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XPostInteractions } from '@/pages/x/components/competitor/performance/x-post-interactions'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XCompactPostProps = {
  post: XPost
}

export function XCompactPost({ post }: XCompactPostProps) {
  return (
    <div className="grid gap-0.5 text-[13px] [overflow-wrap:anywhere]">
      <p className="text-ink-2">
        {formatXDate(post.publishedAt)} · <XPostInteractions post={post} /> ·{' '}
        {X_OPENING_LABELS[post.opening]} · {post.theme ?? 'sem tema'}
      </p>
      <p lang={post.language ?? undefined} className="line-clamp-2">
        {post.text}
      </p>
      <p>
        <XExternalLink href={post.url}>Abrir no X</XExternalLink>
      </p>
    </div>
  )
}
