import type { InstagramFactSource } from '@/api/models/instagram'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { describeSourceDate } from '@/pages/instagram/utils/answer-labels'
import { describeExcerpt, MARKET_LABELS } from '@/pages/instagram/utils/external-page-labels'

type QuestionSourceFactProps = {
  fact: InstagramFactSource
}

export function QuestionSourceFact({ fact }: QuestionSourceFactProps) {
  return (
    <li className="grid min-w-0 content-start gap-0.5 break-words rounded-3 border border-line p-3">
      <p className="text-[13px] font-semibold leading-snug">{fact.statement}</p>
      {(fact.figure || fact.sample) && (
        <p className="text-[12px] text-ink-2">
          {fact.figure && <b className="mr-1.5 text-ink">{fact.figure}</b>}
          {fact.sample && <span>amostra: {fact.sample}</span>}
        </p>
      )}
      <p className="text-[12px] leading-snug text-ink-2">{describeExcerpt(fact)}</p>
      <p className="text-[11px] text-ink-3">
        {describeSourceDate(fact.publishedAt)}
        {fact.market && ` · mercado: ${MARKET_LABELS[fact.market]}`}
        {fact.isSelfDeclared && ' · declarado por quem vende'}
      </p>
      <p>
        <QuestionSourceLink url={fact.url} label={fact.publisher ?? fact.url} />
      </p>
    </li>
  )
}
