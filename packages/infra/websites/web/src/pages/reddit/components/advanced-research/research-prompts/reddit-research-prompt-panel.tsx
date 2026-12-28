import { useParams } from 'react-router'
import type { DocumentSummary } from '@/api/models/document'
import { CompetitorsUnavailable } from '@/layout/components/research/competitors-unavailable'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchPromptsLocked } from '@/layout/components/research/research-prompts-locked'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { getResearchLockReason } from '@/layout/utils/research/get-research-lock-reason'
import { listApprovedCompetitorNames } from '@/layout/utils/research/list-approved-competitor-names'
import { RedditResearchSteps } from '@/pages/reddit/components/advanced-research/research-prompts/reddit-research-steps'

export function RedditResearchPromptPanel({ documents }: { documents: DocumentSummary[] }) {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const projectRequest = useProjectData(projectId)

  if (competitorsRequest.state.isLoading || projectRequest.state.isLoading) return null

  const list = competitorsRequest.state.data
  const lockReason = list ? getResearchLockReason(list) : null

  return (
    <ResearchPromptPanel>
      {!list ? (
        <CompetitorsUnavailable onRetry={() => competitorsRequest.actions.refetch()} />
      ) : lockReason ? (
        <ResearchPromptsLocked reason={lockReason} />
      ) : (
        <RedditResearchSteps
          projectName={projectRequest.state.data?.name ?? projectId}
          approvedCompetitorNames={listApprovedCompetitorNames(list)}
          documents={documents}
        />
      )}
    </ResearchPromptPanel>
  )
}
