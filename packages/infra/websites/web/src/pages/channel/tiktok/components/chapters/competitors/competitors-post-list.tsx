import { useCappedItems } from '@/layout/hooks/use-capped-items'
import { CompetitorsPostItem } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-post-item'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'

type CompetitorsPostListProps = {
  title: string
  finding: string
  posts: DatedPost[]
  readDay: number
}

export function CompetitorsPostList({ title, finding, posts, readDay }: CompetitorsPostListProps) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(posts)
  const pages = readTiktokPages(round.data)?.pages ?? []

  return (
    <div className="grid content-start gap-2">
      <h4 className="font-brand text-[15px] font-extrabold">{title}</h4>
      <FindingLine>{finding}</FindingLine>
      {posts.length > 0 && (
        <ul aria-label={title} className="grid gap-px overflow-hidden rounded-3 bg-line shadow-1">
          {state.visibleItems.map((dated) => (
            <CompetitorsPostItem
              key={dated.post.videoId}
              dated={dated}
              pages={pages}
              readDay={readDay}
            />
          ))}
        </ul>
      )}
      <ShowMoreButton
        hiddenCount={state.hiddenCount}
        isExpanded={state.isExpanded}
        onClick={actions.toggle}
      />
    </div>
  )
}
