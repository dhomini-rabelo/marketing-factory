import { ApiError } from '@/api/client'
import { Channel } from '@/api/models/channel-analysis'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { InitialResearchNotCollected } from '@/pages/reddit/components/initial-research/initial-research-not-collected'

const ANALYSIS_NOT_FOUND_CODE = 'ANALYSIS_NOT_FOUND'

type InitialResearchProps = {
  projectId: string
}

export function InitialResearch({ projectId }: InitialResearchProps) {
  const { error } = useChannelData({ projectId, channel: Channel.REDDIT, enabled: true }).state
  const isNotCollected = error instanceof ApiError && error.code === ANALYSIS_NOT_FOUND_CODE

  if (isNotCollected) return <InitialResearchNotCollected projectId={projectId} />

  return <ChannelAnalysis projectId={projectId} channel={Channel.REDDIT} embedded />
}
