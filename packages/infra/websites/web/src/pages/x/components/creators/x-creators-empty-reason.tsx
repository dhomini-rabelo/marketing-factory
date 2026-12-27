import { XSearchStatus } from '@/api/models/x-competitor'
import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'

type XCreatorsEmptyReasonProps = {
  creators: XCreatorsDocument
}

export function XCreatorsEmptyReason({ creators }: XCreatorsEmptyReasonProps) {
  const done = creators.searches.filter((search) => search.status === XSearchStatus.DONE)
  const search =
    done.length > 0
      ? {
          terms: done.map((item) => item.query),
          resultsRead: done.reduce((total, item) => total + item.resultsRead, 0),
        }
      : null

  return <XReason field="creators" limits={creators.limits} search={search} isCard />
}
