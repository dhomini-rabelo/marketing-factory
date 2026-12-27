import type { InstagramCreator } from '@/api/models/instagram'
import { CreatorConnections } from '@/pages/instagram/components/creators/creator-connections'
import { CreatorFollowers } from '@/pages/instagram/components/creators/creator-followers'
import { CreatorOrigins } from '@/pages/instagram/components/creators/creator-origins'
import { CreatorVideos } from '@/pages/instagram/components/creators/creator-videos'
import {
  describeCitedTools,
  describeCreatorArea,
  describeCreatorMissing,
  describeHabitualViews,
  describeLastVideo,
  describePartnershipNotice,
} from '@/pages/instagram/utils/creator-labels'

type CreatorDetailsProps = {
  creator: InstagramCreator
}

export function CreatorDetails({ creator }: CreatorDetailsProps) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 border-l-4 border-line py-0.5 pl-3">
      <p>área: {describeCreatorArea(creator)}</p>
      <p>público: {creator.audience ?? describeCreatorMissing(creator, 'audience')}</p>
      <CreatorFollowers creator={creator} />
      <p>visualizações habituais: {describeHabitualViews(creator)}</p>
      <p>último vídeo: {describeLastVideo(creator)}</p>
      <p>ferramentas citadas: {describeCitedTools(creator)}</p>
      <CreatorOrigins creator={creator} />
      <CreatorConnections creator={creator} />
      <p>{describePartnershipNotice(creator)}</p>
      <CreatorVideos creator={creator} />
    </div>
  )
}
