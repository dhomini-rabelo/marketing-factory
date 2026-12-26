import { type XMentionSearch, XSearchOutcome, XSearchStatus } from '@/api/models/x-competitor'

type XMentionSearchesProps = {
  searches: XMentionSearch[]
}

export function XMentionSearches({ searches }: XMentionSearchesProps) {
  return (
    <ul aria-label="Buscas feitas" className="grid gap-1.5 [overflow-wrap:anywhere]">
      {searches.map((search) => (
        <li key={search.query}>
          <code>{search.query}</code> ·{' '}
          {search.outcome === XSearchOutcome.OPERATOR_FAILED && search.resultsRead === 0
            ? 'a busca não funcionou'
            : `lidos: ${search.resultsRead} · válidos: ${search.valid}`}
          {search.status === XSearchStatus.INTERRUPTED && ' · busca interrompida'}
        </li>
      ))}
    </ul>
  )
}
