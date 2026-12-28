import { Navigate, useLocation, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { GenericChannelPage } from '@/pages/channel/generic-channel-page'
import { buildSeoPageTabPath } from '@/pages/seo/utils/seo-page-tabs'

export function ChannelPage() {
  const { projectId = '', channel = '' } = useParams()
  const { search } = useLocation()

  if (channel === Channel.SITE_PRICING) {
    return <Navigate replace to={{ pathname: buildSeoPageTabPath(projectId, 'pesquisa-inicial'), search }} />
  }

  return <GenericChannelPage />
}
