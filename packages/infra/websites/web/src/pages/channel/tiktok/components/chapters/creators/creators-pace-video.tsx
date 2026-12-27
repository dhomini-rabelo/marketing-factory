import { describeLeadVideo } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import type { CreatorVideo } from '@/pages/channel/tiktok/utils/creator-readings'

type CreatorsPaceVideoProps = { video: CreatorVideo | null; hasSearches: boolean }

export function CreatorsPaceVideo({ video, hasSearches }: CreatorsPaceVideoProps) {
  if (video === null) return describeLeadVideo(video, hasSearches)

  return (
    <a
      href={video.post.url}
      target="_blank"
      rel="noreferrer"
      className="text-brand"
      onClick={(event) => event.stopPropagation()}
    >
      {describeLeadVideo(video)}
    </a>
  )
}
