import type { XMetrics } from '@/api/models/x-competitor'
import { formatXCount } from '@/pages/x/utils/format-x-number'

type XMetricListProps = {
  metrics: XMetrics
  isApproximate: boolean
}

const METRIC_LABELS: Record<keyof XMetrics, string> = {
  views: 'views',
  likes: 'curtidas',
  replies: 'respostas',
  reposts: 'reposts',
  bookmarks: 'salvos',
}

export function XMetricList({ metrics, isApproximate }: XMetricListProps) {
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1.5">
      {(Object.keys(METRIC_LABELS) as (keyof XMetrics)[]).map((metric) => (
        <div key={metric}>
          <dt className="text-xs text-ink-2">{METRIC_LABELS[metric]}</dt>
          <dd className="font-bold">{formatXCount(metrics[metric], isApproximate)}</dd>
        </div>
      ))}
    </dl>
  )
}
