import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useLinkedinAnalysisData } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { useLinkedinCompetitorsFullData } from '@/layout/hooks/api/use-linkedin-competitors-full-data'
import { BestContent } from '@/pages/channel/components/best-content'
import { ChannelError } from '@/pages/channel/components/channel-error'
import { ChannelHeader } from '@/pages/channel/components/channel-header'
import { ChannelLoading } from '@/pages/channel/components/channel-loading'
import { ChannelNotFound } from '@/pages/channel/components/channel-not-found'
import { ChannelScore } from '@/pages/channel/components/channel-score'
import { ChannelTitle } from '@/pages/channel/components/channel-title'
import { PartialNotice } from '@/pages/channel/components/partial-notice'
import { AnalysisSection } from '@/pages/channel/linkedin/components/analysis/analysis-section'
import { AnalysisTopNav } from '@/pages/channel/linkedin/components/analysis/analysis-top-nav'
import { AspectBlocksWithPosts } from '@/pages/channel/linkedin/components/aspect-blocks-with-posts'
import { CompetitorsSection } from '@/pages/channel/linkedin/components/competitors-section'
import { LinkedinNotCollected } from '@/pages/channel/linkedin/components/linkedin-not-collected'
import { LinkedinPostsNotSaved } from '@/pages/channel/linkedin/components/linkedin-posts-not-saved'
import { ResearchStatusPanel } from '@/pages/channel/linkedin/components/research-status-panel'
import { OriginSeal } from '@/pages/channel/linkedin/components/origin-label'
import { buildCompetitorEntries } from '@/pages/channel/linkedin/utils/competitor-entries'
import {
  ANALYSIS_NOT_FOUND_CODE,
  CHANNEL_NAME,
  CHANNEL_NOT_FOUND_CODE,
  LINKEDIN_CHANNEL,
} from '@/pages/channel/linkedin/utils/linkedin-channel'
import { buildResearchStatus } from '@/pages/channel/linkedin/utils/research-status'
import { groupFindingsByAspect } from '@/pages/channel/utils/group-findings-by-aspect'

export function LinkedinChannelPage() {
  const { projectId = '' } = useParams()
  const channelRequest = useChannelData({ projectId, channel: LINKEDIN_CHANNEL, enabled: true })
  const competitorsRequest = useCompetitorsData(projectId)
  const fullRequest = useLinkedinCompetitorsFullData({ projectId, enabled: true })
  const analysisRequest = useLinkedinAnalysisData({ projectId, enabled: true })
  const { data: analysis, isLoading, isError, error } = channelRequest.state

  if (isLoading || competitorsRequest.state.isLoading || fullRequest.state.isLoading) {
    return (
      <div className="px-9 pb-10 pt-7">
        <ChannelLoading />
      </div>
    )
  }

  const approved = competitorsRequest.state.data?.competitors ?? []
  const statusPanel = (
    <ResearchStatusPanel
      projectId={projectId}
      approved={approved}
      fetched={fullRequest.state.competitors}
      hasError={competitorsRequest.state.isError || fullRequest.state.hasError}
      analysis={analysisRequest}
    />
  )

  if (isError) {
    const code = error instanceof ApiError ? error.code : null
    if (code === CHANNEL_NOT_FOUND_CODE) return <ChannelNotFound />
    if (code === ANALYSIS_NOT_FOUND_CODE) return <LinkedinNotCollected channelName={CHANNEL_NAME} projectId={projectId} statusPanel={statusPanel} />
    return (
      <div className="px-9 pb-10 pt-7">
        <ChannelError onRetry={() => channelRequest.actions.refetch()} />
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="px-9 pb-10 pt-7">
        <ChannelLoading />
      </div>
    )
  }

  const findingsByAspect = groupFindingsByAspect(analysis.findings, approved)
  const entries = buildCompetitorEntries(approved, fullRequest.state.competitors)
  const researchStatus = buildResearchStatus(approved, fullRequest.state.competitors)

  return (
    <div className="px-9 pb-10 pt-7">
      <div className="grid content-start gap-5">
        <div>
          <ChannelTitle projectId={projectId} channelName={CHANNEL_NAME} titleAddon={<OriginSeal />} />
        </div>
        {statusPanel}
      </div>
      <AnalysisTopNav analysis={analysisRequest} />
      <div className="mt-5 grid content-start gap-5">
        <ChannelHeader
          embedded
          projectId={projectId}
          channelName={CHANNEL_NAME}
          collectedAt={analysis.collectedAt}
          findingsByAspect={findingsByAspect}
        />
        {analysis.partial && <PartialNotice />}
        <AnalysisSection
          analysis={analysisRequest}
          approvedCount={researchStatus.approvedTotal}
          latestCollectedAt={researchStatus.latestCollectedAt}
        />
        <div className="grid grid-cols-2 gap-4">
          <ChannelScore score={analysis.score} rationale={analysis.rationale} />
          <BestContent bestContent={analysis.bestContent} />
        </div>
        <AspectBlocksWithPosts findingsByAspect={findingsByAspect} entries={entries} />
        {entries.length > 0 ? (
          <CompetitorsSection entries={entries} hasError={fullRequest.state.hasError} />
        ) : (
          <LinkedinPostsNotSaved />
        )}
      </div>
    </div>
  )
}
