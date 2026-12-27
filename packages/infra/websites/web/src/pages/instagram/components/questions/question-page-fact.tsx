import type { InstagramExternalFact, InstagramExternalPage } from '@/api/models/instagram'
import {
  describeExcerpt,
  describeFactMarket,
  describePublishedAt,
} from '@/pages/instagram/utils/external-page-labels'

type QuestionPageFactProps = {
  fact: InstagramExternalFact
  notMeasured: InstagramExternalPage['notMeasured']
}

export function QuestionPageFact({ fact, notMeasured }: QuestionPageFactProps) {
  return (
    <div className="grid gap-1 break-words">
      <p className="text-[13px] font-semibold leading-snug">{fact.statement}</p>
      {(fact.figure || fact.sample) && (
        <p className="text-[12px] text-ink-2">
          {fact.figure && (
            <b className="mr-1.5 font-brand text-[16px] font-extrabold text-ink">{fact.figure}</b>
          )}
          {fact.sample && <span>amostra: {fact.sample}</span>}
        </p>
      )}
      <p className="text-[12px] leading-snug text-ink-2">{describeExcerpt(fact)}</p>
      <p className="text-[11px] text-ink-3">
        {describePublishedAt(fact.publishedAt)} · {describeFactMarket({ fact, notMeasured })}
      </p>
    </div>
  )
}
