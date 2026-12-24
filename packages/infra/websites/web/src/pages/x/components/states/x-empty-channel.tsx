import { useParams } from 'react-router'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { BestContent } from '@/pages/channel/components/best-content'
import { ChannelScore } from '@/pages/channel/components/channel-score'
import { FindingsByAspect } from '@/pages/channel/components/findings-by-aspect'
import { PartialNotice } from '@/pages/channel/components/partial-notice'
import { groupFindingsByAspect } from '@/pages/channel/utils/group-findings-by-aspect'

export function XEmptyChannel() {
  const { projectId = '' } = useParams()
  const channelRequest = useChannelData({ projectId, channel: 'x', enabled: true })
  const competitorsRequest = useCompetitorsData(projectId)
  const analysis = channelRequest.state.data

  if (!analysis) {
    return null
  }

  return (
    <section aria-label="Síntese anterior do X" className="mt-6 grid gap-4">
      <PartialNotice />
      <ChannelScore score={analysis.score} rationale={analysis.rationale} />
      <BestContent bestContent={analysis.bestContent} />
      <FindingsByAspect
        findingsByAspect={groupFindingsByAspect(
          analysis.findings,
          competitorsRequest.state.data?.competitors ?? [],
        )}
      />
    </section>
  )
}
