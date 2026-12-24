import { XSearchStatus } from '@/api/models/x-competitor'
import type { XCategorySearch } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { X_LANGUAGE_LABELS } from '@/pages/x/utils/x-labels'

type XRequestSearchesProps = {
  searches: XCategorySearch[]
}

export function XRequestSearches({ searches }: XRequestSearchesProps) {
  return (
    <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
      <XDetails summary={<span className="font-semibold">Buscas feitas ({searches.length})</span>}>
        <ul aria-label="Buscas feitas" className="grid gap-1.5 [overflow-wrap:anywhere]">
          {searches.map((search) => (
            <li key={`${search.language}-${search.query}`}>
              <code>{search.query}</code> · {X_LANGUAGE_LABELS[search.language]} · lidos:{' '}
              {search.resultsRead} · válidos: {search.valid} ·{' '}
              {search.status === XSearchStatus.INTERRUPTED ? 'interrompida' : 'concluída'}
            </li>
          ))}
        </ul>
      </XDetails>
    </div>
  )
}
