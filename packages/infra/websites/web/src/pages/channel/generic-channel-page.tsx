import { useParams } from 'react-router'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'

export function GenericChannelPage() {
  const { projectId = '', channel = '' } = useParams()

  return (
    <div className="px-9 pb-10 pt-7">
      <ChannelAnalysis projectId={projectId} channel={channel} />
    </div>
  )
}
