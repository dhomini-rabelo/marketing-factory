import { MetricValue } from '@/pages/channel/linkedin/components/metric-value'
import type { LinkedinPost } from '@/api/models/linkedin-competitor'

type PostMetricsProps = {
  post: LinkedinPost
  shouldShowReactions?: boolean
}

export function PostMetrics({ post, shouldShowReactions = true }: PostMetricsProps) {
  return (
    <span className="inline-flex flex-wrap gap-x-3 text-[12px] tabular-nums text-ink-2">
      {shouldShowReactions && (
        <span>
          <b className="font-bold text-ink">
            <MetricValue value={post.reactions} />
          </b>{' '}
          reações
        </span>
      )}
      <span>
        <b className="font-bold text-ink">
          <MetricValue value={post.comments} />
        </b>{' '}
        comentários
      </span>
      <span>
        <b className="font-bold text-ink">
          <MetricValue value={post.reposts} />
        </b>{' '}
        reposts
      </span>
    </span>
  )
}
