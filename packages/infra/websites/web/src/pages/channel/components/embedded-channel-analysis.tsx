import type { ComponentProps } from 'react'
import type { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'

type EmbeddedChannelAnalysisProps = {
  projectId: string
  channel: Channel
  renderFindings?: ComponentProps<typeof ChannelAnalysis>['renderFindings']
}

export function EmbeddedChannelAnalysis({ projectId, channel, renderFindings }: EmbeddedChannelAnalysisProps) {
  return <ChannelAnalysis projectId={projectId} channel={channel} embedded renderFindings={renderFindings} />
}
