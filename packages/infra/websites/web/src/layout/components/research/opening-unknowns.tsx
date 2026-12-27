import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { useCappedItems } from '@/layout/hooks/use-capped-items'

export type OpeningUnknown = { item: string; searchedIn: string | null }

export function OpeningUnknowns({ unknowns }: { unknowns: OpeningUnknown[] }) {
  const { state, actions } = useCappedItems(unknowns)

  return (
    <div className="grid gap-1 text-[12.5px]">
      <p className="font-bold">O que não se sabe</p>
      <ul className="grid gap-0.5">
        {state.visibleItems.map((unknown) => (
          <li key={unknown.item}>
            {unknown.item}.
            {unknown.searchedIn !== null && (
              <>
                {' '}
                <span className="text-ink-3">Procurado em: {unknown.searchedIn}.</span>
              </>
            )}
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
