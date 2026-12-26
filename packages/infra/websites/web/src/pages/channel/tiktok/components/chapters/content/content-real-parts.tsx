import { ContentBannedVideos } from '@/pages/channel/tiktok/components/chapters/content/content-banned-videos'
import { ContentVideos } from '@/pages/channel/tiktok/components/chapters/content/content-videos'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function ContentRealParts() {
  const { round } = useTiktokRound()
  const { describedVideos } = round.data.content

  return (
    <>
      <ContentVideos videos={describedVideos} />
      <ContentBannedVideos videos={describedVideos} />
    </>
  )
}
