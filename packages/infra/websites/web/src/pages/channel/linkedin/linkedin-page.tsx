import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { ResearchTabBar } from '@/layout/components/research/research-tab-bar'
import { ResearchTabRedirect } from '@/layout/components/research/research-tab-redirect'
import { findResearchPageTab } from '@/layout/utils/research/research-page-tabs'
import { LinkedinAdvancedResearch } from '@/pages/channel/linkedin/components/linkedin-advanced-research'
import { LinkedinInitialResearch } from '@/pages/channel/linkedin/components/linkedin-initial-research'
import { OriginSeal } from '@/pages/channel/linkedin/components/origin-label'
import { CHANNEL_NAME } from '@/pages/channel/linkedin/utils/linkedin-channel'

export function LinkedinChannelPage() {
  const { projectId = '', tab } = useParams()
  const activeTab = findResearchPageTab(tab)

  if (!activeTab) return <ResearchTabRedirect channel={Channel.LINKEDIN} />

  return (
    <div>
      <PageTitle channelName={CHANNEL_NAME} titleAddon={<OriginSeal />} />
      <ResearchTabBar channel={Channel.LINKEDIN} channelName={CHANNEL_NAME} />
      {activeTab.slug === 'pesquisa-inicial' ? (
        <main className="px-9 pb-10 pt-6">
          <LinkedinInitialResearch projectId={projectId} />
        </main>
      ) : (
        <LinkedinAdvancedResearch projectId={projectId} />
      )}
    </div>
  )
}
