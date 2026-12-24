import { XStageStatus } from '@/api/models/x'
import { XSearchStatus } from '@/api/models/x-competitor'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { XRequestSearches } from '@/pages/x/components/overview/x-request-searches'
import { XRequestTopics } from '@/pages/x/components/overview/x-request-topics'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XRequests() {
  const { round } = useXRound()
  const { category } = round
  const isInterrupted = category?.searches.some(
    (search) => search.status === XSearchStatus.INTERRUPTED,
  )
  const stage = isInterrupted ? XStageStatus.INTERRUPTED : null

  return (
    <XOverviewSection title="O que se pede sem citar marca">
      {!category && <XReason field="category" stage={XStageStatus.NOT_STARTED} />}
      {category && (isInterrupted || category.signals.length === 0) && (
        <XReason
          field="signals"
          stage={stage}
          limits={category.limits}
          search={{
            terms: category.searches.map((search) => search.query),
            resultsRead: category.searches.reduce(
              (total, search) => total + search.resultsRead,
              0,
            ),
          }}
        />
      )}
      {category && category.signals.length > 0 && <XRequestTopics signals={category.signals} />}
      {category && category.searches.length > 0 && (
        <XRequestSearches searches={category.searches} />
      )}
    </XOverviewSection>
  )
}
