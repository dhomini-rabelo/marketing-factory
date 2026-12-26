import type { ResearchOpening } from '@/api/models/research'
import { OpeningUnknowns } from '@/layout/components/research/opening-unknowns'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { CERTAINTY_LABELS } from '@/layout/utils/research/research-labels'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

type ChapterOpeningProps = {
  opening: ResearchOpening
  parts?: ChapterPartLink[]
}

export function ChapterOpening({ opening, parts = [] }: ChapterOpeningProps) {
  const { markets } = useResearchScope()

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-3 bg-card p-4 shadow-1">
      <p className="text-[15px] font-bold">{opening.question}</p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {[markets.home, markets.abroad].map((market) => (
          <div key={market.key} data-mercado={market.key} className="border-l-4 border-brand pl-3">
            <p className="text-[11px] font-bold uppercase text-ink-3">{market.label}</p>
            <p className="text-[16px] font-semibold leading-snug">{opening.answers[market.key]}</p>
          </div>
        ))}
      </div>
      <p className="text-[12.5px] text-ink-2">
        <b className="text-ink">Certeza {CERTAINTY_LABELS[opening.certainty]}.</b> {opening.certaintyReason}
      </p>
      {opening.unknowns.length > 0 && <OpeningUnknowns unknowns={opening.unknowns} />}
      {parts.length > 0 && (
        <nav aria-label={`Partes: ${opening.question}`} className="flex flex-wrap gap-1.5 border-t border-line pt-2.5">
          {parts.map((part) => (
            <button
              key={part.id}
              type="button"
              className="rounded-full border border-line px-3 py-1 text-[12px] font-semibold text-brand hover:border-brand"
              onClick={() => scrollToSection(part.id)}
            >
              {part.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
