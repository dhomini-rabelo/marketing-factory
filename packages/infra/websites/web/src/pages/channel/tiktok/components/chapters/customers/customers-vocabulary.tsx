import type { TiktokExpression, TiktokMarket } from '@/api/models/tiktok-round-data'
import { describeEmptyQuotes } from '@/pages/channel/tiktok/components/chapters/customers/empty-quotes-text'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

const toBareText = (text: string) => text.replace(/^[\s"'“”‘’]+|[\s"'“”‘’.]+$/g, '').toLowerCase()

type CustomersVocabularyProps = {
  heading: string
  market: TiktokMarket
  expressions: TiktokExpression[]
}

export function CustomersVocabulary({ heading, market, expressions }: CustomersVocabularyProps) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(expressions)

  return (
    <div className="grid content-start gap-1 rounded-3 bg-card p-3 shadow-1">
      <h4 className="text-[11px] font-bold uppercase text-ink-3">{heading}</h4>
      {expressions.length === 0 && (
        <p className="text-[12.5px] font-semibold text-attention">{describeEmptyQuotes(round, market)}</p>
      )}
      <ul>
        {state.visibleItems.map(({ expression, usedBy, reveals, evidence }, index) => (
          <li key={`${index}:${expression}`} className="grid gap-0.5 border-t border-line py-1.5 first:border-t-0">
            <p className="text-[12px]">
              <span className="mr-1.5 text-[11px] font-bold uppercase text-ink-3">{usedBy}</span>
              {toBareText(evidence.statement) !== toBareText(expression) && <b className="mr-1.5">“{expression}”</b>}
              <b>Revela:</b> {reveals}
            </p>
            <WebEvidence evidence={evidence} />
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
