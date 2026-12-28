import { Channel } from '@/api/models/channel-analysis'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useLinkedinCompetitorsFullData } from '@/layout/hooks/api/use-linkedin-competitors-full-data'
import { EmbeddedChannelAnalysis } from '@/pages/channel/components/embedded-channel-analysis'
import { AspectBlocksWithPosts } from '@/pages/channel/linkedin/components/aspect-blocks-with-posts'
import { buildCompetitorEntries } from '@/pages/channel/linkedin/utils/competitor-entries'

type LinkedinInitialResearchProps = {
  projectId: string
}

export function LinkedinInitialResearch({ projectId }: LinkedinInitialResearchProps) {
  const competitorsRequest = useCompetitorsData(projectId)
  const fullRequest = useLinkedinCompetitorsFullData({ projectId, enabled: true })
  const entries = buildCompetitorEntries(
    competitorsRequest.state.data?.competitors ?? [],
    fullRequest.state.competitors,
  )

  return (
    <EmbeddedChannelAnalysis
      projectId={projectId}
      channel={Channel.LINKEDIN}
      renderFindings={(findingsByAspect) => (
        <AspectBlocksWithPosts findingsByAspect={findingsByAspect} entries={entries} />
      )}
    />
  )
}
