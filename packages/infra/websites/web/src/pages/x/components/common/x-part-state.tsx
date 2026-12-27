import { cn } from '@/layout/utils/styles'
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
  searchFailureText?: string | null
  companies?: { read: number; total: number }
  footnote?: ReactNode
  children: ReactNode
}

export function XPartState({
  what,
  stage,
  hasData,
  searchFailure = null,
  searchFailureText = null,
  companies,
  footnote,
  children,
}: XPartStateProps) {
  const failureText =
    searchFailureText ?? (searchFailure ? X_SEARCH_FAILURE_TEXTS[searchFailure] : null)

  if (!hasData) {
    return (
      <div className={cn(X_EMPTY_CARD_CLASS_NAME, 'grid gap-1')}>
        <p>{failureText ?? describeXEmptyPart(what, stage)}</p>
        {footnote}
      </div>
    )
  }

  const notes = [
    companies && `${companies.read} de ${companies.total} empresas lidas`,
    stage === XStageStatus.INTERRUPTED && 'leitura interrompida',
  ].filter(Boolean)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {(notes.length > 0 || failureText || footnote) && (
        <div className={cn(X_EMPTY_CARD_CLASS_NAME, 'grid gap-1')}>
          {notes.length > 0 && <p className="text-[12px] text-ink-3">{notes.join(' · ')}</p>}
          {failureText && <p className="text-[12px] text-attention">{failureText}</p>}
          {footnote}
        </div>
      )}
      {children}
    </div>
  )
}
