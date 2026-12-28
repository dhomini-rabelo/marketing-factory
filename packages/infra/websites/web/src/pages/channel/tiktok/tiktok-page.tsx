import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { ResearchTabBar } from '@/layout/components/research/research-tab-bar'
import { ResearchTabRedirect } from '@/layout/components/research/research-tab-redirect'
import { findResearchPageTab } from '@/layout/utils/research/research-page-tabs'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { TiktokAdvancedResearch } from '@/pages/channel/tiktok/components/tiktok-advanced-research'
import { TiktokFrame } from '@/pages/channel/tiktok/components/tiktok-frame'
import { TiktokPageContent } from '@/pages/channel/tiktok/components/tiktok-page-content'
import { TIKTOK_CHANNEL_NAME } from '@/pages/channel/tiktok/utils/channel-name'

export function TiktokChannelPage() {
  const { projectId = '', tab } = useParams()
  const activeTab = findResearchPageTab(tab)

  if (!activeTab) return <ResearchTabRedirect channel={Channel.TIKTOK} />

  return (
    <div>
      <PageTitle channelName={TIKTOK_CHANNEL_NAME} className="px-6 max-md:px-3" />
      <ResearchTabBar channel={Channel.TIKTOK} channelName={TIKTOK_CHANNEL_NAME} className="mx-6 max-md:mx-3" />
      {activeTab.slug === 'pesquisa-inicial' ? (
        <TiktokFrame>
          <TiktokPageContent>
            <EmbeddedChannelAnalysis projectId={projectId} channel={Channel.TIKTOK} />
          </TiktokPageContent>
        </TiktokFrame>
      ) : (
        <TiktokAdvancedResearch />
      )}
    </div>
  )
}
