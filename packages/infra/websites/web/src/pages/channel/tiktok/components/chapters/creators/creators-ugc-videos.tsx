import { useCappedItems } from '@/layout/hooks/use-capped-items'
import { CreatorsUgcVideo } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-video'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import type { UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'

const VISIBLE_VIDEOS = 3

type CreatorsUgcVideosProps = { videos: UgcVideo[]; emptyText: string }

export function CreatorsUgcVideos({ videos, emptyText }: CreatorsUgcVideosProps) {
  const { state, actions } = useCappedItems(videos, VISIBLE_VIDEOS)

  if (videos.length === 0) return <p className="text-ink-3">{emptyText}</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
        {state.visibleItems.map((video) => (
          <CreatorsUgcVideo key={video.post.videoId} video={video} />
        ))}
      </ul>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
