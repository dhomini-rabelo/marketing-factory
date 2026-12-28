import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'
import { ResearchTabBar } from '@/layout/components/research/research-tab-bar'
import { ResearchTabRedirect } from '@/layout/components/research/research-tab-redirect'
import { findResearchPageTab } from '@/layout/utils/research/research-page-tabs'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { AdvancedResearch } from '@/pages/reddit/components/advanced-research/advanced-research'

export function RedditPage() {
  const { projectId = '', tab } = useParams()
  const activeTab = findResearchPageTab(tab)

  if (!activeTab) return <ResearchTabRedirect channel={Channel.REDDIT} />

  return (
    <div className="grid w-0 min-w-full grid-cols-1 content-start">
      <PageTitle channelName="Reddit" />
      <ResearchTabBar channel={Channel.REDDIT} channelName="Reddit" />
      <div className="grid grid-cols-1 content-start gap-5 px-9 pb-12 pt-6">
        {activeTab.slug === 'pesquisa-avancada' ? (
          <>
            <AdvancedResearch projectId={projectId} />
            <ResearchMaterialSection projectId={projectId} research="reddit" />
          </>
        ) : (
          <EmbeddedChannelAnalysis projectId={projectId} channel={Channel.REDDIT} />
        )}
      </div>
    </div>
  )
}
