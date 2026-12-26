import { AnalysisDetails } from '@/pages/reddit/components/blocks/analysis/analysis-details'
import { ResearchChip } from '@/pages/reddit/components/blocks/research-chip'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { AnalysisCard } from '@/pages/reddit/utils/research-view'

type AnalysisCardItemProps = {
  card: AnalysisCard
}

export function AnalysisCardItem({ card }: AnalysisCardItemProps) {
  const { number, title, reasoning, size, confidence, details } = card

  return (
    <article className="grid min-w-0 auto-rows-max grid-cols-1 rounded-3 bg-card wrap-break-word shadow-1">
      <div className="grid grid-cols-1 content-start gap-1.5 p-3.5">
        <h4 className="flex gap-2 text-[15px] leading-[1.35] font-bold">
          <i className="text-brand not-italic">{number}</i>
          {' '}
          <span>
            <RichTextContent content={title} />
          </span>
        </h4>
        {reasoning && (
          <p className="text-[13px] leading-relaxed">
            <RichTextContent content={reasoning} /> <ResearchChip variant="hipótese">Hipótese</ResearchChip>
          </p>
        )}
        {size && (
          <p className="text-[12.5px] leading-snug font-semibold">
            <RichTextContent content={size} />
          </p>
        )}
        {confidence && (
          <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[11.5px] text-ink-3">
            <span>Confiança</span>
            {confidence.level && <ResearchChip variant={confidence.level}>{confidence.level}</ResearchChip>}
            <span>
              <RichTextContent content={confidence.reason} />
            </span>
          </p>
        )}
      </div>
      {details.length > 0 && <AnalysisDetails details={details} />}
    </article>
  )
}
