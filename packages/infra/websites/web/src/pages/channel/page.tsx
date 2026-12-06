import { useParams } from 'react-router'
import { GenericChannelPage } from '@/pages/channel/generic-channel-page'
import { LinkedinChannelPage } from '@/pages/channel/linkedin/linkedin-page'

const LINKEDIN_CHANNEL = 'linkedin'

export function ChannelPage() {
  const { channel = '' } = useParams()

  return channel === LINKEDIN_CHANNEL ? <LinkedinChannelPage /> : <GenericChannelPage />
}
