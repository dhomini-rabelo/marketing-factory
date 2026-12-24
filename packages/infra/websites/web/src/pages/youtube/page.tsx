import { Navigate, useLocation, useParams } from 'react-router'
import { PageTitle } from '@/layout/components/common/page-title'
import { PageTabBar } from '@/layout/components/common/page-tab-bar'
import { AdvancedResearch } from '@/pages/youtube/components/advanced-research/advanced-research'
import { InitialResearch } from '@/pages/youtube/components/initial-research'
import { buildYoutubePageTabPath, findYoutubePageTab, YOUTUBE_PAGE_TABS } from '@/pages/youtube/utils/youtube-page-tabs'

export function YoutubePage() {
  const { projectId = '', tab } = useParams()
  const { search } = useLocation()
  const activeTab = findYoutubePageTab(tab)

  if (!activeTab) return <Navigate replace to={{ pathname: buildYoutubePageTabPath(projectId, ''), search }} />

  const tabs = YOUTUBE_PAGE_TABS.map(({ slug, label }) => ({ path: buildYoutubePageTabPath(projectId, slug), label }))

  return (
    <div className="grid content-start">
      <PageTitle channelName="YouTube" />
      <PageTabBar label="Abas do YouTube" tabs={tabs} />
      <main className="grid content-start gap-9 px-9 pb-12 pt-6">
        {activeTab.slug === 'pesquisa-avancada' ? (
          <AdvancedResearch projectId={projectId} />
        ) : (
          <InitialResearch projectId={projectId} />
        )}
      </main>
    </div>
  )
}
