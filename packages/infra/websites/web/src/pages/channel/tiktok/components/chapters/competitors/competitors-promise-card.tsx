import type { ReactNode } from 'react'
import type { TiktokPromiseRow } from '@/api/models/tiktok-round-data'
import { CompetitorsSources } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sources'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

type CompetitorsPromiseCardProps = {
  title: string
  note?: ReactNode
  promises: TiktokPromiseRow[]
}

export function CompetitorsPromiseCard({ title, note, promises }: CompetitorsPromiseCardProps) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(promises)

  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] content-start gap-1.5 rounded-3 bg-card p-3 shadow-1">
      <p className="flex items-center gap-2">
        <span className="text-[13.5px] font-bold">{title}</span>
        <SourceMark kind="web" />
      </p>
      {promises.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
      <ul>
        {state.visibleItems.map(({ promise, brands, evidences }, index) => (
          <li key={`${promise} ${index}`} className="border-t border-line py-1.5 first:border-t-0">
            <p className="text-[13px] font-semibold leading-snug">{promise}</p>
            {brands.length > 0 && <p className="text-[11.5px] text-ink-3">{brands.join(', ')}</p>}
            {evidences.length > 0 && (
              <details className="text-[12px]">
                <summary className="cursor-pointer font-semibold text-brand">fonte</summary>
                <div className="pt-1">
                  <CompetitorsSources evidences={evidences} />
                </div>
              </details>
            )}
          </li>
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
      {note && <div className="wrap-anywhere text-[11.5px] leading-snug text-ink-3">{note}</div>}
    </section>
  )
}
