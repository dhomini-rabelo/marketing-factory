import type { XStageStatus } from '@/api/models/x'
import type { XCategoryDocument, XCategoryRequest } from '@/api/models/x-round-document'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'

type XCategoryRequestsProps = {
  category: XCategoryDocument
  stage: XStageStatus
}

const RECENT_DAYS = 30
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000

function XRequestCard({ request, isOld }: { request: XCategoryRequest; isOld: boolean }) {
  const { ref } = useXFocusTarget<HTMLLIElement>(buildXPostFocusKey(request.url))

  return (
    <li ref={ref} className="grid content-start gap-1.5 rounded-3 bg-card p-3.5 shadow-1">
      <p className="font-semibold [overflow-wrap:anywhere]">{request.need}</p>
      <XQuote text={request.text} language={request.language} translation={request.textPt} />
      <XMetricList metrics={request.metrics} isApproximate={request.metricsApproximate} />
      <p className="text-xs text-ink-2">
        {formatXDate(request.publishedAt)}
        {isOld && ` · mais de ${RECENT_DAYS} dias antes da leitura`} ·{' '}
        <XExternalLink href={request.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}

export function XCategoryRequests({ category, stage }: XCategoryRequestsProps) {
  const oldestRecent =
    Date.parse(category.collectedAt) - RECENT_DAYS * DAY_IN_MILLISECONDS
  const requests = [...category.requests].sort((first, second) =>
    second.publishedAt.localeCompare(first.publishedAt),
  )

  return (
    <XPartState what="pedidos de indicação" stage={stage} hasData={requests.length > 0}>
      <ul aria-label="Pedidos de indicação" className="grid items-start gap-3 text-[13px] md:grid-cols-2">
        {requests.map((request) => (
          <XRequestCard
            key={request.url}
            request={request}
            isOld={Date.parse(request.publishedAt) < oldestRecent}
          />
        ))}
      </ul>
    </XPartState>
  )
}
