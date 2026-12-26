import { Fragment } from 'react'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { RichText } from '@/pages/reddit/utils/research-view'

type TallyGapsProps = {
  gaps: RichText[][]
}

export function TallyGaps({ gaps }: TallyGapsProps) {
  return gaps.map((gap, gapIndex) => (
    <p key={gapIndex} className="rounded-2 bg-code-bg px-3 py-2 text-[12.5px] text-attention italic wrap-break-word">
      {gap.map((value, valueIndex) => (
        <Fragment key={valueIndex}>
          {valueIndex > 0 && ' · '}
          <RichTextContent content={value} />
        </Fragment>
      ))}
    </p>
  ))
}
