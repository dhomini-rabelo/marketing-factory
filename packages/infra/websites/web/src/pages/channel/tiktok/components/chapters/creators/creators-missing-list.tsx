import type { TiktokRealCreator } from '@/api/models/tiktok-round-data'
import { CreatorsMissingItem } from '@/pages/channel/tiktok/components/chapters/creators/creators-missing-item'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function CreatorsMissingList({ creators }: { creators: TiktokRealCreator[] }) {
  const { round } = useTiktokRound()
  const unconfirmed = creators.filter((creator) => !creator.confirmed)
  const { state, actions } = useCappedItems(unconfirmed)

  if (unconfirmed.length === 0) {
    const emptyText = creators.length === 0 ? describeWebAbsence(round) : 'nenhum perfil com dado faltando'

    return <p className="text-[13px] text-ink-2">{emptyText}</p>
  }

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
