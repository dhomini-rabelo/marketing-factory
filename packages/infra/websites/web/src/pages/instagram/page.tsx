import { Navigate, useLocation, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTabBar } from '@/layout/components/common/page-tab-bar'
import { PageTitle } from '@/layout/components/common/page-title'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { Research } from '@/pages/instagram/components/research/research'
import {
  buildInstagramPageTabPath,
  findInstagramPageTab,
  INSTAGRAM_PAGE_TABS,
} from '@/pages/instagram/utils/instagram-page-tabs'

export function InstagramPage() {
  const { projectId = '', tab } = useParams()
  const { search } = useLocation()
  const activeTab = findInstagramPageTab(tab)

  if (!activeTab) return <Navigate replace to={{ pathname: buildInstagramPageTabPath(projectId, ''), search }} />

  const tabs = INSTAGRAM_PAGE_TABS.map(({ slug, label }) => ({ path: buildInstagramPageTabPath(projectId, slug), label }))

  return (
    <div className="grid w-0 min-w-full grid-cols-1 content-start">
      <PageTitle channelName="Instagram" />
      <PageTabBar label="Abas do Instagram" tabs={tabs} />
      <div className="grid grid-cols-1 content-start gap-5 px-9 pb-12 pt-6">
        {activeTab.slug === 'analise-inicial' ? (
          <EmbeddedChannelAnalysis projectId={projectId} channel={Channel.INSTAGRAM} />
        ) : (
          <Research />
        )}
      </div>
    </div>
  )
}
