import { XStageStatus } from '@/api/models/x'
import type { XCategoryDocument } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XRequestSearches } from '@/pages/x/components/overview/x-request-searches'
import { XRequestTopics } from '@/pages/x/components/overview/x-request-topics'

type XCategoryPainsProps = {
  category: XCategoryDocument
  stage: XStageStatus
}

export function XCategoryPains({ category, stage }: XCategoryPainsProps) {
  const isInterrupted = stage === XStageStatus.INTERRUPTED

  return (
    <>
      {(isInterrupted || category.signals.length === 0) && (
        <XReason
          field="signals"
          isCard={category.signals.length === 0}
          stage={isInterrupted ? stage : null}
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
      {category.signals.length > 0 && <XRequestTopics signals={category.signals} />}
      {category.searches.length > 0 && <XRequestSearches searches={category.searches} />}
    </>
  )
}
