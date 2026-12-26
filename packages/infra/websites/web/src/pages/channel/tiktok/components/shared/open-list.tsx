import { OpenListItem, type OpenItem } from '@/pages/channel/tiktok/components/shared/open-list-item'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'

export type { OpenItem }

type OpenListProps = {
  heading: string
  items: OpenItem[]
  emptyText: string
}

export function OpenList({ heading, items, emptyText }: OpenListProps) {
  const { state, actions } = useCappedItems(items)

  return (
    <div className="grid content-start gap-1 rounded-3 bg-card p-3 shadow-1">
      <h4 className="text-[11px] font-bold uppercase text-ink-3">{heading}</h4>
      {items.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{emptyText}</p>}
      <ul>
        {state.visibleItems.map((item) => (
          <OpenListItem key={item.id} item={item} />
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
