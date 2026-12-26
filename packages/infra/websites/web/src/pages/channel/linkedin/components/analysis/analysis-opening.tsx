import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'
import { AnalysisNav } from '@/pages/channel/linkedin/components/analysis/analysis-nav'
import { AnalysisShowMoreButton } from '@/pages/channel/linkedin/components/analysis/analysis-show-more-button'
import { useCappedItems } from '@/pages/channel/linkedin/hooks/use-capped-items'
import { formatAnalysisDate } from '@/pages/channel/linkedin/utils/analysis-notices'
import type { AnalysisPartLink } from '@/pages/channel/linkedin/utils/analysis-parts'

type AnalysisOpeningProps = {
  analysis: LinkedinAnalysisHttp
  parts: AnalysisPartLink[]
}

export function AnalysisOpening({ analysis, parts }: AnalysisOpeningProps) {
  const { opening, competitors, collectionFolder, collectedAt } = analysis
  const { visibleItems, hiddenCount, isExpanded, toggle } = useCappedItems(opening.unknowns)

  return (
    <div data-abertura className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      <p className="text-[15px] font-bold">{opening.question}</p>
      <div className="border-l-4 border-brand pl-3">
        <p className="whitespace-pre-line text-[16px] font-semibold leading-snug">{opening.answer}</p>
      </div>
      <p className="text-[12.5px] text-ink-2">
        <b className="text-ink">Certeza {opening.certainty}.</b> {opening.certaintyReason}
      </p>
      <p className="text-[12px] text-ink-3">
        Concorrentes analisados: {competitors.join(', ')} · coleta de {formatAnalysisDate(collectedAt)}
        {collectionFolder && ` · pasta ${collectionFolder}`}
      </p>
      {opening.unknowns.length > 0 && (
        <div className="grid gap-1 text-[12.5px]">
          <p className="font-bold">O que não se sabe</p>
          <ul className="grid gap-0.5">
            {visibleItems.map((unknown) => (
              <li key={unknown.item}>
                {unknown.item}.{' '}
                {unknown.searchedIn && <span className="text-ink-3">Procurado em: {unknown.searchedIn}.</span>}
              </li>
            ))}
          </ul>
          <AnalysisShowMoreButton hiddenCount={hiddenCount} isExpanded={isExpanded} onClick={toggle} />
        </div>
      )}
      <AnalysisNav parts={parts} />
    </div>
  )
}
