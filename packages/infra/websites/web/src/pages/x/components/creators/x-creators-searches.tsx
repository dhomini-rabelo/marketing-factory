import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsOutOfFilter } from '@/pages/x/components/creators/x-creators-out-of-filter'
import { XCreatorsSearchTerms } from '@/pages/x/components/creators/x-creators-search-terms'
import { summarizeXSearches } from '@/pages/x/utils/x-creators'

type XCreatorsSearchesProps = {
  creators: XCreatorsDocument
}

export function XCreatorsSearches({ creators }: XCreatorsSearchesProps) {
  const { searches, outOfFilter, limits } = creators
  const missingFields = limits.missing.map((item) => item.field)

  return (
    <XCreatorsBlock title="Buscas e referências fora do filtro">
      {searches.length > 0 && <p>{summarizeXSearches(searches)}</p>}
      {(searches.length === 0 || missingFields.includes('searches')) && (
        <XReason field="searches" limits={limits} isCard={searches.length === 0} />
      )}
      {(outOfFilter.length === 0 || missingFields.includes('outOfFilter')) && (
        <XReason field="outOfFilter" limits={limits} isCard={outOfFilter.length === 0} />
      )}
      {(searches.length > 0 || outOfFilter.length > 0) && (
        <div className="rounded-2 bg-card shadow-1">
          {searches.length > 0 && <XCreatorsSearchTerms searches={searches} />}
          {outOfFilter.length > 0 && <XCreatorsOutOfFilter posts={outOfFilter} />}
        </div>
      )}
    </XCreatorsBlock>
  )
}
