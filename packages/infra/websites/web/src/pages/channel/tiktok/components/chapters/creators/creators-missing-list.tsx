import type { TiktokRealCreator } from '@/api/models/tiktok-round-data'
import { CreatorsMissingItem } from '@/pages/channel/tiktok/components/chapters/creators/creators-missing-item'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'

export function CreatorsMissingList({ creators }: { creators: TiktokRealCreator[] }) {
  const { state, actions } = useCappedItems(creators)

  if (creators.length === 0) return <p className="text-[13px] text-ink-2">nenhum perfil com dado faltando</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
      <ul>
        {state.visibleItems.map((creator, index) => (
          <CreatorsMissingItem key={`${creator.handle}-${index}`} creator={creator} />
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
