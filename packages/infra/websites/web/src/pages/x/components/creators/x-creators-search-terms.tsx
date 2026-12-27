import { XSearchStatus } from '@/api/models/x-competitor'
import type { XCreatorSearch } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { groupXCreatorSearches } from '@/pages/x/utils/x-creators'

type XCreatorsSearchTermsProps = {
  searches: XCreatorSearch[]
}

const HALVES = [1, 2] as const

export function XCreatorsSearchTerms({ searches }: XCreatorsSearchTermsProps) {
  const summary = searches.length === 1 ? 'A busca' : `As ${searches.length} buscas`

  return (
    <XDetails summary={summary}>
      <ul aria-label="Termos buscados" className="grid gap-2 [overflow-wrap:anywhere]">
        {groupXCreatorSearches(searches).map(([query, halves]) => (
          <li key={query}>
            <strong>{query}</strong>
            {HALVES.map((half) => {
              const search = halves.find((item) => item.half === half)

              return (
                <p key={half} className="text-ink-2">
                  {half}º semestre:{' '}
                  {search
                    ? `${search.resultsRead} lidos, ${search.valid} válidos`
                    : 'não feita'}
                  {search?.status === XSearchStatus.INTERRUPTED && ' (parou antes do fim)'}
                </p>
              )
            })}
          </li>
        ))}
      </ul>
    </XDetails>
  )
}
