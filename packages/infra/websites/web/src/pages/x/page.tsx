import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'
import { ResearchTabBar } from '@/layout/components/research/research-tab-bar'
import { ResearchTabRedirect } from '@/layout/components/research/research-tab-redirect'
import { findResearchPageTab } from '@/layout/utils/research/research-page-tabs'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { XContent } from '@/pages/x/components/x-content'
import { XNavigationProvider } from '@/pages/x/components/x-navigation-provider'

export function XPage() {
  const { projectId = '', tab } = useParams()
  const activeTab = findResearchPageTab(tab)

  if (!activeTab) return <ResearchTabRedirect channel={Channel.X_NETWORK} />

  return (
    <div>
      <PageTitle channelName="X" className="px-6" />
      <ResearchTabBar channel={Channel.X_NETWORK} channelName="X" className="mx-6" />
      <main className="px-6 pb-10 pt-4">
        {activeTab.slug === 'pesquisa-inicial' ? (
          <EmbeddedChannelAnalysis projectId={projectId} channel={Channel.X_NETWORK} />
        ) : (
          <XNavigationProvider>
            <XContent />
            <div className="mt-6 empty:hidden">
              <ResearchMaterialSection projectId={projectId} research="x" />
            </div>
          </XNavigationProvider>
        )}
      </main>
    </div>
  )
}
