import type { ChapterOpening } from '@/api/models/youtube-research-chapters'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'

export function OpeningUnknowns({ unknowns }: { unknowns: ChapterOpening['unknowns'] }) {
  const { state, actions } = useCappedItems(unknowns)

  return (
    <div className="grid gap-1 text-[12.5px]">
      <p className="font-bold">O que não se sabe</p>
      <ul className="grid gap-0.5">
        {state.visibleItems.map((unknown) => (
          <li key={unknown.item}>
            {unknown.item}. <span className="text-ink-3">Procurado em: {unknown.searchedIn}.</span>
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
