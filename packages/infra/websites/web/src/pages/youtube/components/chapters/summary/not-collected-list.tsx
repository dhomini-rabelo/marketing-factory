import type { SummaryChapter } from '@/api/models/youtube-research-chapters'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'

export function NotCollectedList({ items }: { items: SummaryChapter['reading']['notCollected'] }) {
  const { state, actions } = useCappedItems(items)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-1.5 break-words border-line max-lg:border-t max-lg:pt-3 lg:border-l lg:pl-6">
      <h4 className="text-[13px] font-bold">Não coletado</h4>
      {items.length === 0 ? (
        <p className="text-[12.5px] text-ink-3">Nada ficou registrado como não coletado.</p>
      ) : (
        <ul aria-label="Não coletado" className="grid gap-1 text-[12.5px]">
          {state.visibleItems.map(({ item, reason }) => (
            <li key={item}>
              <b>{item}</b>: {reason}
            </li>
          ))}
        </ul>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
