import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { ReactNode } from 'react'
import { XStageStatus } from '@/api/models/x'
import { describeXEmptyPart } from '@/pages/x/utils/x-missing-situation'
import { X_SEARCH_FAILURE_TEXTS, type XSearchFailure } from '@/pages/x/utils/x-search-failure'

type XPartStateProps = {
  what: string
  stage: XStageStatus
  hasData: boolean
  searchFailure?: XSearchFailure | null
  companies?: { read: number; total: number }
  children: ReactNode
}

export function XPartState({
  what,
  stage,
  hasData,
  searchFailure = null,
  companies,
  children,
}: XPartStateProps) {
  if (!hasData) {
    return (
      <p className={X_EMPTY_CARD_CLASS_NAME}>
        {describeXEmptyPart(what, stage, searchFailure)}
      </p>
    )
  }

  const notes = [
    companies && `${companies.read} de ${companies.total} empresas lidas`,
    stage === XStageStatus.INTERRUPTED && 'leitura interrompida',
  ].filter(Boolean)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {notes.length > 0 && <p className="text-[12px] text-ink-3">{notes.join(' · ')}</p>}
      {searchFailure && (
        <p className="text-[12px] text-attention">{X_SEARCH_FAILURE_TEXTS[searchFailure]}</p>
      )}
      {children}
    </div>
  )
}
