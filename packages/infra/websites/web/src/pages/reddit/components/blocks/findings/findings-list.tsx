import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { Finding } from '@/pages/reddit/utils/research-view'

type FindingsListProps = {
  findings: Finding[]
}

export function FindingsList({ findings }: FindingsListProps) {
  return (
    <div className={CARD_CLASS}>
      <ol className="grid grid-cols-1 gap-1.5 wrap-break-word">
        {findings.map((finding) => (
          <li
            key={finding.number}
            className="grid grid-cols-[20px_minmax(0,2fr)_minmax(0,3fr)] gap-2.5 border-t border-line pt-1.5 first:border-t-0 max-[860px]:grid-cols-[20px_minmax(0,1fr)]"
          >
            <i className="font-bold text-brand not-italic">{finding.number}</i>
            <b className="text-[13px] leading-snug">
              <RichTextContent content={finding.title} />
            </b>
            <p className="text-[12.5px] text-ink-2 max-[860px]:col-start-2">
              <RichTextContent content={finding.body} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
