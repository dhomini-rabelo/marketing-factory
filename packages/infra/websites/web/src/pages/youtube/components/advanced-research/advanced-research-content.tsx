import type { YoutubeResearch } from '@/api/models/youtube-research'
import { useSeoTab } from '@/pages/seo/contexts/seo-tab-context'
import { SEO_OVERVIEW_TAB } from '@/pages/seo/utils/seo-tab'
import { CompetitorTabs } from '@/pages/youtube/components/advanced-research/competitor-tabs'
import { ResearchHeader } from '@/pages/youtube/components/advanced-research/research-header'
import { CompetitorDetail } from '@/pages/youtube/components/competitor/competitor-detail'
import { YoutubeOverview } from '@/pages/youtube/components/overview/youtube-overview'

type AdvancedResearchContentProps = {
  research: YoutubeResearch
}

export function AdvancedResearchContent({ research }: AdvancedResearchContentProps) {
  const { state: tabState } = useSeoTab()
  const activeCompetitor = research.competitors.find((competitor) => competitor.name === tabState.activeTab)

  return (
    <>
      <CompetitorTabs competitors={research.competitors} />
      <ResearchHeader research={research} />
      {tabState.activeTab === SEO_OVERVIEW_TAB && <YoutubeOverview research={research} />}
      {activeCompetitor && <CompetitorDetail key={activeCompetitor.name} competitor={activeCompetitor} research={research} />}
    </>
  )
}
