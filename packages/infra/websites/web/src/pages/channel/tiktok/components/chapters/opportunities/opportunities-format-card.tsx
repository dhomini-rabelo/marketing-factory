import type { TiktokSuggestion, TiktokTestSuggestion } from '@/api/models/tiktok-round-data'
import { OpportunitiesOrigin } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-origin'
import { OpportunitiesTestBlock } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-test-block'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'

type OpportunitiesFormatCardProps = {
  position: number
  suggestion: TiktokSuggestion
  tests: TiktokTestSuggestion[]
}

export function OpportunitiesFormatCard({ position, suggestion, tests }: OpportunitiesFormatCardProps) {
  return (
    <article aria-label={suggestion.title} className="grid grid-rows-[auto_1fr] rounded-3 bg-card shadow-1">
      <div className="grid content-start gap-1.5 p-3.5">
        <h4 className="flex gap-2 text-[15px] font-bold leading-snug">
          <span className="text-brand">{position}</span>
          {suggestion.title}
        </h4>
        <p className="text-[13px] leading-relaxed">{suggestion.reason}</p>
        <p className="text-[12.5px] font-semibold leading-snug">{suggestion.proof}</p>
        <EvidenceView evidence={suggestion.evidence} />
        <OpportunitiesOrigin conclusionId={suggestion.conclusionId} />
      </div>
      {tests.map((test) => (
        <OpportunitiesTestBlock key={test.title} test={test} />
      ))}
      {tests.length === 0 && (
        <p className="border-t border-line p-3.5 text-[12.5px] font-semibold text-attention">
          nenhum teste sugerido para este formato
        </p>
      )}
    </article>
  )
}
