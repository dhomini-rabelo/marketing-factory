import type { ReactNode } from 'react'
import { XStageStatus } from '@/api/models/x'
import { XSearchFailure } from '@/pages/x/utils/x-chapter-gaps'

type XPartStateProps = {
  what: string
  stage: XStageStatus
  hasData: boolean
  searchFailure?: XSearchFailure | null
  companies?: { read: number; total: number }
  children: ReactNode
}

const SEARCH_FAILURE_TEXTS: Record<XSearchFailure, string> = {
  [XSearchFailure.FALLBACK]: 'A busca não funcionou; usamos uma busca alternativa.',
  [XSearchFailure.FAILED]: 'A busca não funcionou. Não dá para dizer que não existe.',
}

const EMPTY_TEXTS: Record<XStageStatus, (what: string) => string> = {
  [XStageStatus.NOT_STARTED]: (what) => `Ainda não lido. Vai mostrar ${what}.`,
  [XStageStatus.INTERRUPTED]: (what) => `Leitura interrompida. Vai mostrar ${what}.`,
  [XStageStatus.DONE]: (what) => `Procuramos e não achamos ${what}.`,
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
      <p className="text-[13px] text-ink-2">
        {searchFailure ? SEARCH_FAILURE_TEXTS[searchFailure] : EMPTY_TEXTS[stage](what)}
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
        <p className="text-[12px] text-attention">{SEARCH_FAILURE_TEXTS[searchFailure]}</p>
      )}
      {children}
    </div>
  )
}
