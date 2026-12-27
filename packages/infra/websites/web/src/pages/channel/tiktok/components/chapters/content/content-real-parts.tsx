import { ContentBannedVideos } from '@/pages/channel/tiktok/components/chapters/content/content-banned-videos'
import { ContentVideos } from '@/pages/channel/tiktok/components/chapters/content/content-videos'
import { FormatsStudies } from '@/pages/channel/tiktok/components/chapters/content/formats-studies'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function ContentRealParts() {
  const { round } = useTiktokRound()
  const { describedVideos, studies, studyWarnings } = round.data.content

  return (
    <>
      <ContentVideos videos={describedVideos} />
      <ContentBannedVideos videos={describedVideos} />
      <FormatsStudies studies={studies} warnings={studyWarnings} />
    </>
  )
}
