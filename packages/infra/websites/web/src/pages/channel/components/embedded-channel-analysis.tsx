import type { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'

type EmbeddedChannelAnalysisProps = {
  projectId: string
  channel: Channel
}

export function EmbeddedChannelAnalysis({ projectId, channel }: EmbeddedChannelAnalysisProps) {
  return <ChannelAnalysis projectId={projectId} channel={channel} embedded />
}
