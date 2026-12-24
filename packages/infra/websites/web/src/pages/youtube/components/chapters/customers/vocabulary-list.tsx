import type { CustomersChapter } from '@/api/models/youtube-research-chapters'
import { VocabularyItem } from '@/pages/youtube/components/chapters/customers/vocabulary-item'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import { NOT_FOUND_TEXT } from '@/pages/youtube/utils/study-labels'

type VocabularyListProps = {
  heading: string
  expressions: CustomersChapter['vocabulary']
}

export function VocabularyList({ heading, expressions }: VocabularyListProps) {
  const { state, actions } = useCappedItems(expressions)

  return (
    <div role="group" aria-label={heading} className="grid min-w-0 content-start gap-1 rounded-3 bg-card p-3 shadow-1">
      <h4 className="text-[11px] font-bold uppercase text-ink-3">{heading}</h4>
      {expressions.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{NOT_FOUND_TEXT}</p>}
      <ul>
        {state.visibleItems.map((entry) => (
          <VocabularyItem key={entry.id} entry={entry} />
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
