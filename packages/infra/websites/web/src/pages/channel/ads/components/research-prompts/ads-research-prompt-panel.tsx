import { useParams } from 'react-router'
import type { ChannelAnalysis } from '@/api/models/channel-analysis'
import { CompetitorsUnavailable } from '@/layout/components/research/competitors-unavailable'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchPromptsLocked } from '@/layout/components/research/research-prompts-locked'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useDocumentsData } from '@/layout/hooks/api/use-documents-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { getResearchLockReason } from '@/layout/utils/research/get-research-lock-reason'
import { listApprovedCompetitorNames } from '@/layout/utils/research/list-approved-competitor-names'
import { AdsResearchSteps } from '@/pages/channel/ads/components/research-prompts/ads-research-steps'
import { DocumentsUnavailable } from '@/pages/channel/ads/components/research-prompts/documents-unavailable'

export function AdsResearchPromptPanel({ analysis }: { analysis: ChannelAnalysis | null }) {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const projectRequest = useProjectData(projectId)
  const documentsRequest = useDocumentsData(projectId)

  const requests = [competitorsRequest, projectRequest, documentsRequest]
  if (requests.some((request) => request.state.isLoading)) return null

  const list = competitorsRequest.state.data
  const documents = documentsRequest.state.data
  const lockReason = list ? getResearchLockReason(list) : null

  return (
    <ResearchPromptPanel>
      {!list ? (
        <CompetitorsUnavailable onRetry={() => competitorsRequest.actions.refetch()} />
      ) : lockReason ? (
        <ResearchPromptsLocked reason={lockReason} />
      ) : !documents ? (
        <DocumentsUnavailable onRetry={() => documentsRequest.actions.refetch()} />
      ) : (
        <AdsResearchSteps
          projectName={projectRequest.state.data?.name ?? projectId}
          approvedCompetitorNames={listApprovedCompetitorNames(list)}
          documents={documents}
          analysis={analysis}
        />
      )}
    </ResearchPromptPanel>
  )
}
