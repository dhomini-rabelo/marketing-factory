import type { XMetrics, XPost } from '@/api/models/x-competitor'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount, X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'

type XPostMetricsProps = {
  post: XPost
}

const METRIC_LABELS: Record<keyof XMetrics, string> = {
  views: 'views',
  likes: 'curtidas',
  replies: 'respostas',
  reposts: 'reposts',
  bookmarks: 'salvos',
}

export function XPostMetrics({ post }: XPostMetricsProps) {
  const { indicators } = useXRound()
  const indicator = indicators?.posts.find((item) => item.url === post.url)
  const perThousand = indicators
    ? formatXCount(indicator?.interactionsPerThousandViews ?? null)
    : X_LOAD_FAILED

  return (
    <div className="grid gap-1.5 border-t border-line pt-2">
      <dl className="flex flex-wrap gap-x-5 gap-y-1.5">
        {(Object.keys(METRIC_LABELS) as (keyof XMetrics)[]).map((metric) => (
          <div key={metric}>
            <dt className="text-xs text-ink-2">{METRIC_LABELS[metric]}</dt>
            <dd className="font-bold">
              {formatXCount(post.metrics[metric], post.metricsApproximate)}
            </dd>
          </div>
        ))}
      </dl>
      <p>Interações por mil views: {perThousand}</p>
    </div>
  )
}
