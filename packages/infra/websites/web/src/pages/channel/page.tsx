import { Navigate, useLocation, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { buildSeoPageTabPath } from '@/pages/seo/utils/seo-page-tabs'

export function ChannelPage() {
  const { projectId = '', channel = '' } = useParams()
  const { search } = useLocation()

  if (channel === Channel.SITE_PRICING) {
    return <Navigate replace to={{ pathname: buildSeoPageTabPath(projectId, 'pesquisa-inicial'), search }} />
  }

  return (
    <div className="px-9 pb-10 pt-7">
      <ChannelAnalysis projectId={projectId} channel={channel} />
    </div>
  )
}
