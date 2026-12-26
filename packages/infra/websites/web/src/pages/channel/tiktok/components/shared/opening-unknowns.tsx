import type { TiktokChapterOpening } from '@/api/models/tiktok-round-data'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'

export function OpeningUnknowns({ unknowns }: { unknowns: TiktokChapterOpening['unknowns'] }) {
  const { state, actions } = useCappedItems(unknowns)

  if (unknowns.length === 0) return null

  return (
    <div className="grid gap-1 text-[12.5px]">
      <p className="font-bold">O que não se sabe</p>
      <ul className="grid gap-0.5">
        {state.visibleItems.map((unknown, index) => (
          <li key={`${unknown.item}-${index}`}>
            {unknown.item}. <span className="text-ink-3">Procurado em: {unknown.searchedIn}.</span>
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
