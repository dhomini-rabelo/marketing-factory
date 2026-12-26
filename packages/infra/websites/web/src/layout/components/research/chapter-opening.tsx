import type { ResearchOpening } from '@/api/models/research'
import { ChapterOpeningCard } from '@/layout/components/research/chapter-opening-card'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { CERTAINTY_LABELS } from '@/layout/utils/research/research-labels'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'

type ChapterOpeningProps = {
  opening: ResearchOpening
  parts?: ChapterPartLink[]
}

export function ChapterOpening({ opening, parts }: ChapterOpeningProps) {
  const { markets } = useResearchScope()

  return (
    <ChapterOpeningCard question={opening.question} unknowns={opening.unknowns} parts={parts}>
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
    </ChapterOpeningCard>
  )
}
