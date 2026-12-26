import { ResearchChip } from '@/pages/reddit/components/blocks/research-chip'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { Finding } from '@/pages/reddit/utils/research-view'

type SynthesisFindingCardProps = {
  finding: Finding
}

export function SynthesisFindingCard({ finding }: SynthesisFindingCardProps) {
  const { number, title, body, confidence } = finding

  return (
    <article className="flex min-w-0 flex-col gap-1.5 rounded-3 bg-card p-3.5 wrap-break-word shadow-1">
      <h4 className="flex gap-2 text-[15px] leading-[1.35] font-bold">
        <i className="text-brand not-italic">{number}</i>
        {' '}
        <span>
          <RichTextContent content={title} />
        </span>
      </h4>
      {body.length > 0 && (
        <p className="text-[13px] leading-relaxed">
          <RichTextContent content={body} />
        </p>
      )}
      {confidence && (
        <>
          <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[11.5px] text-ink-3">
            <ResearchChip variant={confidence.level}>Confiança {confidence.level}</ResearchChip>
            <span>
              <RichTextContent content={confidence.note} />
            </span>
          </p>
          <p className="mt-auto text-[11.5px] font-semibold text-ink-3">
            <RichTextContent content={confidence.sources} />
          </p>
        </>
      )}
    </article>
  )
}
