import { Navigate, useLocation, useParams } from 'react-router'
import { PageTitle } from '@/layout/components/common/page-title'
import { PageTabBar } from '@/layout/components/common/page-tab-bar'
import { cn } from '@/layout/utils/styles'
import { AdvancedResearch } from '@/pages/youtube/components/advanced-research/advanced-research'
import { InitialResearch } from '@/pages/youtube/components/initial-research'
import { buildYoutubePageTabPath, findYoutubePageTab, YOUTUBE_PAGE_TABS } from '@/pages/youtube/utils/youtube-page-tabs'

export function YoutubePage() {
  const { projectId = '', tab } = useParams()
  const { search } = useLocation()
  const activeTab = findYoutubePageTab(tab)

  if (!activeTab) return <Navigate replace to={{ pathname: buildYoutubePageTabPath(projectId, ''), search }} />

  const tabs = YOUTUBE_PAGE_TABS.map(({ slug, label }) => ({ path: buildYoutubePageTabPath(projectId, slug), label }))
  const isAdvancedTab = activeTab.slug === 'pesquisa-avancada'

  return (
    <div className="grid content-start">
      <PageTitle channelName="YouTube" className={cn(isAdvancedTab && 'px-6')} />
      <PageTabBar label="Abas do YouTube" tabs={tabs} className={cn(isAdvancedTab && 'mx-6')} />
      <main className={cn('grid content-start gap-9 pb-12', isAdvancedTab ? 'px-6 pt-4' : 'px-9 pt-6')}>
        {isAdvancedTab ? (
          <AdvancedResearch projectId={projectId} />
        ) : (
          <InitialResearch projectId={projectId} />
        )}
      </main>
    </div>
  )
}
