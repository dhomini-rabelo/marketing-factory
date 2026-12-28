import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'
import { ResearchTabBar } from '@/layout/components/research/research-tab-bar'
import { ResearchTabRedirect } from '@/layout/components/research/research-tab-redirect'
import { findResearchPageTab } from '@/layout/utils/research/research-page-tabs'
import { cn } from '@/layout/utils/styles'
import { AdvancedResearch } from '@/pages/youtube/components/advanced-research/advanced-research'
import { InitialResearch } from '@/pages/youtube/components/initial-research'

export function YoutubePage() {
  const { projectId = '', tab } = useParams()
  const activeTab = findResearchPageTab(tab)

  if (!activeTab) return <ResearchTabRedirect channel={Channel.YOUTUBE} />

  const isAdvancedTab = activeTab.slug === 'pesquisa-avancada'

  return (
    <div className="grid content-start">
      <PageTitle channelName="YouTube" />
      <ResearchTabBar channel={Channel.YOUTUBE} channelName="YouTube" />
      <main className={cn('grid content-start gap-9 pb-12', isAdvancedTab ? 'px-6 pt-4' : 'px-9 pt-6')}>
        {isAdvancedTab ? (
          <>
            <AdvancedResearch projectId={projectId} />
            <ResearchMaterialSection projectId={projectId} research="youtube" />
          </>
        ) : (
          <InitialResearch projectId={projectId} />
        )}
      </main>
    </div>
  )
}
