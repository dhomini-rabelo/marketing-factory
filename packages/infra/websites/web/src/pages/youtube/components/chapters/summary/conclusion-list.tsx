import type { SummaryChapter } from '@/api/models/youtube-research-chapters'
import { ConclusionCard } from '@/pages/youtube/components/chapters/summary/conclusion-card'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'

export function ConclusionList({ conclusions }: { conclusions: SummaryChapter['conclusions'] }) {
  const { state, actions } = useCappedItems(conclusions)

  if (conclusions.length === 0) return <p className="text-[12.5px] text-ink-3">Nenhuma conclusão na pesquisa.</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <ol aria-label="Conclusões" className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {state.visibleItems.map((conclusion, index) => (
          <ConclusionCard key={conclusion.id} position={index + 1} conclusion={conclusion} />
        ))}
      </ol>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
