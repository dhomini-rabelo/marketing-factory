import type { ResearchConclusion } from '@/api/models/research'
import { ConclusionCard } from '@/layout/components/research/conclusion-card'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { useCappedItems } from '@/layout/hooks/use-capped-items'

export function ConclusionList({ conclusions }: { conclusions: ResearchConclusion[] }) {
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
