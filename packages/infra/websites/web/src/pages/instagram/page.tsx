import { useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { PageTitle } from '@/layout/components/common/page-title'
import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'
import { ResearchTabBar } from '@/layout/components/research/research-tab-bar'
import { ResearchTabRedirect } from '@/layout/components/research/research-tab-redirect'
import { findResearchPageTab } from '@/layout/utils/research/research-page-tabs'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { Research } from '@/pages/instagram/components/research/research'
import { LEGACY_INITIAL_TAB } from '@/pages/instagram/utils/legacy-initial-tab'

export function InstagramPage() {
  const { projectId = '', tab } = useParams()
  const activeTab = findResearchPageTab(tab)

  if (tab === LEGACY_INITIAL_TAB) return <ResearchTabRedirect channel={Channel.INSTAGRAM} slug="pesquisa-inicial" />
  if (!activeTab) return <ResearchTabRedirect channel={Channel.INSTAGRAM} />

  return (
    <div className="grid w-0 min-w-full grid-cols-1 content-start">
      <PageTitle channelName="Instagram" />
      <ResearchTabBar channel={Channel.INSTAGRAM} channelName="Instagram" />
      <div className="grid grid-cols-1 content-start gap-5 px-9 pb-12 pt-6">
        {activeTab.slug === 'pesquisa-inicial' ? (
          <EmbeddedChannelAnalysis projectId={projectId} channel={Channel.INSTAGRAM} />
        ) : (
          <>
            <Research />
            <ResearchMaterialSection projectId={projectId} research="instagram" />
          </>
        )}
      </div>
    </div>
  )
}
