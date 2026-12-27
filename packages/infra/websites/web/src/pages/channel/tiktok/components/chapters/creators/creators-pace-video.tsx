import { describeLeadVideo } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import type { CreatorVideo } from '@/pages/channel/tiktok/utils/creator-readings'

export function CreatorsPaceVideo({ video }: { video: CreatorVideo | null }) {
  if (video === null) return describeLeadVideo(video)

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
