import type { XRepresentativePost } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_FORMAT_LABELS } from '@/pages/x/utils/x-labels'

type XPersonPostProps = {
  post: XRepresentativePost
}

export function XPersonPost({ post }: XPersonPostProps) {
  const { ref } = useXFocusTarget<HTMLLIElement>(buildXPostFocusKey(post.url))

  return (
    <li ref={ref} className="grid gap-1.5 border-t border-line pt-2">
      <p className="text-xs text-ink-2">
        {X_FORMAT_LABELS[post.format]} · {formatXDate(post.publishedAt)}
      </p>
      <XQuote text={post.text} language={null} isTruncated={post.textTruncated} />
      <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
      <p className="text-xs">
        <XExternalLink href={post.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}
