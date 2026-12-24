import type { ChapterOpening as Opening } from '@/api/models/youtube-research-chapters'
import { OpeningUnknowns } from '@/pages/youtube/components/study/opening-unknowns'
import type { ChapterPartLink } from '@/pages/youtube/utils/chapters'
import { scrollToSection } from '@/pages/youtube/utils/scroll-to-section'
import { CERTAINTY_LABELS, MARKET_LABELS, STUDY_MARKETS } from '@/pages/youtube/utils/study-labels'

type ChapterOpeningProps = {
  opening: Opening
  parts?: ChapterPartLink[]
}

export function ChapterOpening({ opening, parts = [] }: ChapterOpeningProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-3 bg-card p-4 shadow-1">
      <p className="text-[15px] font-bold">{opening.question}</p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {STUDY_MARKETS.map((market) => (
          <div key={market} data-mercado={market} className="border-l-4 border-brand pl-3">
            <p className="text-[11px] font-bold uppercase text-ink-3">{MARKET_LABELS[market]}</p>
            <p className="text-[16px] font-semibold leading-snug">{opening.answers[market]}</p>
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
