import { ApiError } from '@/api/client'
import type { Channel } from '@/api/models/channel-analysis'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { EmbeddedChannelNotCollected } from '@/pages/channel/components/embedded-channel-not-collected'

const ANALYSIS_NOT_FOUND_CODE = 'ANALYSIS_NOT_FOUND'

type EmbeddedChannelAnalysisProps = {
  projectId: string
  channel: Channel
}

export function EmbeddedChannelAnalysis({ projectId, channel }: EmbeddedChannelAnalysisProps) {
  const { error } = useChannelData({ projectId, channel, enabled: true }).state
  const isNotCollected = error instanceof ApiError && error.code === ANALYSIS_NOT_FOUND_CODE

  if (isNotCollected) return <EmbeddedChannelNotCollected projectId={projectId} />

  return <ChannelAnalysis projectId={projectId} channel={channel} embedded />
}
