import { Navigate, useLocation, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTabBar } from '@/layout/components/common/page-tab-bar'
import { PageTitle } from '@/layout/components/common/page-title'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { AdvancedResearch } from '@/pages/reddit/components/advanced-research/advanced-research'
import { buildRedditPageTabPath, findRedditPageTab, REDDIT_PAGE_TABS } from '@/pages/reddit/utils/reddit-page-tabs'

export function RedditPage() {
  const { projectId = '', tab } = useParams()
  const { search } = useLocation()
  const activeTab = findRedditPageTab(tab)

  if (!activeTab) return <Navigate replace to={{ pathname: buildRedditPageTabPath(projectId, ''), search }} />

  const tabs = REDDIT_PAGE_TABS.map(({ slug, label }) => ({ path: buildRedditPageTabPath(projectId, slug), label }))

  return (
    <div className="grid w-0 min-w-full grid-cols-1 content-start">
      <PageTitle channelName="Reddit" />
      <PageTabBar label="Abas do Reddit" tabs={tabs} />
      <div className="grid grid-cols-1 content-start gap-5 px-9 pb-12 pt-6">
        {activeTab.slug === 'pesquisa-avancada' ? (
          <AdvancedResearch projectId={projectId} />
        ) : (
          <EmbeddedChannelAnalysis projectId={projectId} channel={Channel.REDDIT} />
        )}
      </div>
    </div>
  )
}
