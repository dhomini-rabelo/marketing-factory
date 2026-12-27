import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { ReactNode } from 'react'
import type { XCompetitor } from '@/api/models/x'
import { XMentionSearches } from '@/pages/x/components/chapters/mentions/x-mention-searches'
import { XPeopleSearch } from '@/pages/x/components/competitor/people/x-people-search'

type XCompanySearchesProps = {
  competitor: XCompetitor
}

const NO_SEARCH_TEXT = 'Nenhuma busca registrada'

function XSearchGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <h3 className="text-base font-bold">{title}</h3>
      {children}
    </section>
  )
}

export function XCompanySearches({ competitor }: XCompanySearchesProps) {
  const { mentionSearches, brandReplySearch, representativeSearch } = competitor
  const hasPeopleSearch =
    representativeSearch.queries.length > 0 || representativeSearch.profilesOpened > 0

  return (
    <>
      <XSearchGroup title="Buscas por menções">
        {mentionSearches.length > 0 ? (
          <XMentionSearches searches={mentionSearches} />
        ) : (
          <p className={X_EMPTY_CARD_CLASS_NAME}>{NO_SEARCH_TEXT}</p>
        )}
      </XSearchGroup>
      <XSearchGroup title="Busca das respostas da marca">
        {brandReplySearch ? (
          <XMentionSearches searches={[{ ...brandReplySearch, purpose: null }]} />
        ) : (
          <p className={X_EMPTY_CARD_CLASS_NAME}>{NO_SEARCH_TEXT}</p>
        )}
      </XSearchGroup>
      <XSearchGroup title="Busca de quem fala pela empresa">
        {hasPeopleSearch ? (
          <XPeopleSearch search={representativeSearch} />
        ) : (
          <p className={X_EMPTY_CARD_CLASS_NAME}>{NO_SEARCH_TEXT}</p>
        )}
      </XSearchGroup>
    </>
  )
}
