import type { XPost } from '@/api/models/x-competitor'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount, X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'

type XPostMetricsProps = {
  post: XPost
}

export function XPostMetrics({ post }: XPostMetricsProps) {
  const { indicators } = useXRound()
  const indicator = indicators?.posts.find((item) => item.url === post.url)
  const perThousand = indicators
    ? formatXCount(indicator?.interactionsPerThousandViews ?? null)
    : X_LOAD_FAILED

  return (
    <div className="grid gap-1.5 border-t border-line pt-2">
      <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
      <p>Interações por mil views: {perThousand}</p>
    </div>
  )
}
