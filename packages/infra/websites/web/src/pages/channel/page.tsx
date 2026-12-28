import { Navigate, useLocation, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { AdsPage } from '@/pages/channel/ads/ads-page'
import { GenericChannelPage } from '@/pages/channel/generic-channel-page'
import { buildSeoPageTabPath } from '@/pages/seo/utils/seo-page-tabs'

export function ChannelPage() {
  const { projectId = '', channel = '' } = useParams()
  const { search } = useLocation()

  if (channel === Channel.SITE_PRICING) {
    return <Navigate replace to={{ pathname: buildSeoPageTabPath(projectId, 'pesquisa-inicial'), search }} />
  }

  if (channel === Channel.ADS) {
    return <AdsPage />
  }

  return <GenericChannelPage />
}
