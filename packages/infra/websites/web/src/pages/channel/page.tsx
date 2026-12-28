import { Navigate, useLocation, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { AdsPage } from '@/pages/channel/ads/ads-page'
import { GenericChannelPage } from '@/pages/channel/generic-channel-page'
import { LinkedinChannelPage } from '@/pages/channel/linkedin/linkedin-page'
import { LINKEDIN_CHANNEL } from '@/pages/channel/linkedin/utils/linkedin-channel'
import { TiktokChannelPage } from '@/pages/channel/tiktok/tiktok-page'
import { buildSeoPageTabPath } from '@/pages/seo/utils/seo-page-tabs'

export function ChannelPage() {
  const { projectId = '', channel = '' } = useParams()
  const { search } = useLocation()

  if (channel === Channel.SITE_PRICING) {
    return <Navigate replace to={{ pathname: buildSeoPageTabPath(projectId, 'pesquisa-inicial'), search }} />
  }

  if (channel === Channel.TIKTOK) {
    return <TiktokChannelPage />
  }

  if (channel === Channel.ADS) {
    return <AdsPage />
  }

  return channel === LINKEDIN_CHANNEL ? <LinkedinChannelPage /> : <GenericChannelPage />
}
