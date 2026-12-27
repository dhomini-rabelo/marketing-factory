import type { InstagramAnswerSources, InstagramQuotesVisual } from '@/api/models/instagram'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { describeQuote, findSourceLink } from '@/pages/instagram/utils/answer-sources'

type QuotesVisualProps = {
  visual: InstagramQuotesVisual
  sources: InstagramAnswerSources
}

export function QuotesVisual({ visual, sources }: QuotesVisualProps) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-3 bg-card p-3 shadow-1 max-md:grid-cols-1">
      {visual.quotes.map((quote) => {
        const link = findSourceLink(quote.source, sources)
        const text = describeQuote(quote, sources)

        return (
          <li key={quote.id} className="grid content-start gap-0.5">
            {text && <p className="text-[13px] leading-snug text-ink">{text}</p>}
            {quote.translation && (
              <p className="text-[12px] leading-snug text-ink-2">Tradução: {quote.translation}</p>
            )}
            <p className="flex flex-wrap items-baseline gap-x-1.5 text-[11px] text-ink-3">
              <span>{quote.context}</span>
              {link && <QuestionSourceLink url={link} label="abrir" />}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
