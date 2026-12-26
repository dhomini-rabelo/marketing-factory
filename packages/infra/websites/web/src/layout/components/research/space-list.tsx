import type { ResearchSpace } from '@/api/models/research'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { SpaceCard } from '@/layout/components/research/space-card'
import { useCappedItems } from '@/layout/hooks/use-capped-items'

export function SpaceList({ spaces }: { spaces: ResearchSpace[] }) {
  const { state, actions } = useCappedItems(spaces)

  if (spaces.length === 0) return <p className="text-[13px] text-ink-3">Nenhum espaço do mercado na pesquisa.</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-3">
        {state.visibleItems.map((space) => (
          <SpaceCard key={space.id} space={space} />
        ))}
      </div>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
