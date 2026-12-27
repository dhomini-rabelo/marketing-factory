import { useCappedItems } from '@/layout/hooks/use-capped-items'
import { ContentSearchVideo } from '@/pages/channel/tiktok/components/chapters/content/content-search-video'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import type { CategoryVideo } from '@/pages/channel/tiktok/utils/category-searches'

type ContentSearchVideosProps = { term: string; videos: CategoryVideo[] }

export function ContentSearchVideos({ term, videos }: ContentSearchVideosProps) {
  const { state, actions } = useCappedItems(videos)

  return (
    <details className="text-[12.5px]">
      <summary className="cursor-pointer font-semibold text-ink-2">{`Vídeos de "${term}", na ordem da busca`}</summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 pt-1.5">
        <ol aria-label={`Vídeos de "${term}"`} className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
          {state.visibleItems.map((video) => (
            <ContentSearchVideo key={video.post.videoId} video={video} />
          ))}
        </ol>
        <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
      </div>
    </details>
  )
}
