import type { TiktokCreator } from '@/api/models/tiktok-round-data'
import { ItemQuote } from '@/pages/channel/tiktok/components/shared/item-quote'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { listVideoItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { countCreatorTypes } from '@/pages/channel/tiktok/utils/creator-types'

export function CreatorsTypesList({ creators }: { creators: TiktokCreator[] }) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(countCreatorTypes(creators))
  const videos = listVideoItems(round.data, creators[0].market)

  return (
    <div className="grid content-start gap-2.5">
      <ul className="grid content-start gap-2.5">
        {state.visibleItems.map(({ type, count, example }) => {
          const video = videos.find((item) => item.id === example.video.id)

          return (
            <li key={type} className="grid gap-1 border-b border-line pb-2.5 last:border-b-0 last:pb-0">
              <p className="flex items-baseline justify-between gap-2 text-[12.5px]">
                <b>{type}</b>
                <span className="whitespace-nowrap text-ink-3">
                  {count} de {creators.length} criadores
                </span>
              </p>
              {video && <ItemQuote item={video} />}
            </li>
          )
        })}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
