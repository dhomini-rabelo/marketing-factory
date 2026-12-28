import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useLinkedinAnalysisData } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { useLinkedinCompetitorsFullData } from '@/layout/hooks/api/use-linkedin-competitors-full-data'
import { buildEmptyResearchText } from '@/layout/utils/research/build-empty-research-text'
import { ChannelLoading } from '@/pages/channel/components/channel-loading'
import { LinkedinResearchContent } from '@/pages/linkedin/components/linkedin-research-content'
import { ResearchStatusPanel } from '@/pages/linkedin/components/research-status-panel'

type LinkedinAdvancedResearchProps = {
  projectId: string
}

export function LinkedinAdvancedResearch({ projectId }: LinkedinAdvancedResearchProps) {
  const competitorsRequest = useCompetitorsData(projectId)
  const fullRequest = useLinkedinCompetitorsFullData({ projectId, enabled: true })
  const analysisRequest = useLinkedinAnalysisData({ projectId, enabled: true })
  const approved = competitorsRequest.state.data?.competitors ?? []
  const hasNoCollection = fullRequest.state.competitors.length === 0
  const hasCompetitorsError =
    competitorsRequest.state.isError || (competitorsRequest.state.isFetched && !competitorsRequest.state.data)
  const hasError = hasCompetitorsError || fullRequest.state.hasError
  const isRetrying =
    fullRequest.state.isRetrying || (hasCompetitorsError && competitorsRequest.state.isFetching)
  const isLoading =
    !competitorsRequest.state.isFetched ||
    fullRequest.state.isLoading ||
    (hasNoCollection && !analysisRequest.state.isFetched)

  function handleRetry() {
    competitorsRequest.actions.refetch()
    fullRequest.actions.refetch()
  }

  if (isLoading) {
    return (
      <main className="px-9 pb-10 pt-4">
        <ChannelLoading />
      </main>
    )
  }

  return (
    <main className="px-9 pb-10 pt-4">
      <ResearchStatusPanel
        projectId={projectId}
        approved={approved}
        fetched={fullRequest.state.competitors}
        hasError={hasError}
        analysis={analysisRequest}
      />
      {hasNoCollection && analysisRequest.state.isNotSaved && !hasError ? (
        <p className="mt-5 text-base text-ink-2">{buildEmptyResearchText('do LinkedIn')}</p>
      ) : (
        <LinkedinResearchContent
          analysis={analysisRequest}
          approved={approved}
          collection={fullRequest}
          failure={{ hasError, isRetrying }}
          onRetry={handleRetry}
        />
      )}
      <div className="mt-5 empty:hidden">
        <ResearchMaterialSection projectId={projectId} research="linkedin" />
      </div>
    </main>
  )
}
