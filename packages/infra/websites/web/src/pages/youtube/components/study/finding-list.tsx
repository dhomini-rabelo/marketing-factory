import type { Finding } from '@/api/models/youtube-research-chapters'
import { FindingItem } from '@/pages/youtube/components/study/finding-item'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import { NOT_FOUND_TEXT } from '@/pages/youtube/utils/study-labels'

type FindingListProps = {
  heading: string
  findings: Finding[]
}

export function FindingList({ heading, findings }: FindingListProps) {
  const { state, actions } = useCappedItems(findings)

  return (
    <div role="group" aria-label={heading} className="grid min-w-0 content-start gap-1 rounded-3 bg-card p-3 shadow-1">
      <h4 className="text-[11px] font-bold uppercase text-ink-3">{heading}</h4>
      {findings.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{NOT_FOUND_TEXT}</p>}
      <ul>
        {state.visibleItems.map((finding) => (
          <FindingItem key={finding.id} finding={finding} />
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
