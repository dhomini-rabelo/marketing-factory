import type { XMention } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_STANCE_LABELS } from '@/pages/x/utils/x-labels'

type XMentionCardProps = {
  mention: XMention
}

export function XMentionCard({ mention }: XMentionCardProps) {
  const { ref } = useXFocusTarget<HTMLLIElement>(buildXPostFocusKey(mention.url))

  return (
    <li
      ref={ref}
      className="grid gap-2 rounded-2 bg-card px-3.5 py-3 shadow-1 [overflow-wrap:anywhere]"
    >
      <p className="text-xs text-ink-2">
        {X_STANCE_LABELS[mention.stance]} · {formatXDate(mention.publishedAt)}
        {mention.rivals.length > 0 && ` · cita ${mention.rivals.join(', ')}`}
      </p>
      <XQuote text={mention.text} language={mention.language} translation={mention.textPt} />
      <XMetricList metrics={mention.metrics} isApproximate={mention.metricsApproximate} />
      <p className="text-xs">
        <XExternalLink href={mention.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}
