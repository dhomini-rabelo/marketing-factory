import { Fragment } from 'react'
import { ResearchChip } from '@/pages/reddit/components/blocks/research-chip'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { AnalysisDetail } from '@/pages/reddit/utils/research-view'

type AnalysisDetailsProps = {
  details: AnalysisDetail[]
}

export function AnalysisDetails({ details }: AnalysisDetailsProps) {
  return (
    <dl className="grid grid-cols-[96px_minmax(0,1fr)] content-start gap-x-2 gap-y-1.5 border-t border-line p-3.5 text-[12.5px] leading-[1.45] max-[860px]:grid-cols-1">
      {details.map((detail) => (
        <Fragment key={detail.label}>
          <dt className="text-ink-3">{detail.label}</dt>
          <dd className="min-w-0">
            <RichTextContent content={detail.text} />
            {detail.isHypothesis && (
              <>
                {' '}
                <ResearchChip variant="hipótese">Hipótese</ResearchChip>
              </>
            )}
            {detail.items.length > 0 && (
              <ul className="list-disc pl-4">
                {detail.items.map((item, index) => (
                  <li key={index}>
                    <RichTextContent content={item} />
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </Fragment>
      ))}
    </dl>
  )
}
