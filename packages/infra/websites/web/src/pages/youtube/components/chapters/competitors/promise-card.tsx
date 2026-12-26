import type { CompetitorsChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceList } from '@/pages/youtube/components/study/evidence-list'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'

type PromiseCardProps = {
  title: string
  promises: CompetitorsChapter['promises']
}

export function PromiseCard({ title, promises }: PromiseCardProps) {
  const { state, actions } = useCappedItems(promises)

  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] content-start gap-1.5 rounded-3 bg-card p-3 shadow-1">
      <h4 className="text-[13.5px] font-bold">{title}</h4>
      <ul>
        {state.visibleItems.map((promise) => (
          <li key={promise.id} className="border-t border-line py-1.5 first:border-t-0">
            <p className="text-[13px] font-semibold leading-snug">{promise.promise}</p>
            <p className="text-[11.5px] text-ink-3">{promise.brands.join(', ') || 'nenhuma marca'}</p>
            {promise.evidences.length > 0 && (
              <details className="text-[12px]">
                <summary className="cursor-pointer font-semibold text-brand">fonte</summary>
                <div className="pt-1">
                  <EvidenceList evidences={promise.evidences} />
                </div>
              </details>
            )}
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </section>
  )
}
