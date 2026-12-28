import { useParams } from 'react-router'
import { CompetitorApproval } from '@/api/models/competitor'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { CompetitorsUnavailable } from '@/layout/components/research/competitors-unavailable'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchPromptsLocked } from '@/layout/components/research/research-prompts-locked'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { useYoutubeCollectionData } from '@/layout/hooks/api/use-youtube-collection-data'
import { listApprovedCompetitorNames } from '@/layout/utils/research/list-approved-competitor-names'
import { CollectionUnavailable } from '@/pages/youtube/components/advanced-research/research-prompts/collection-unavailable'
import { YoutubeResearchSteps } from '@/pages/youtube/components/advanced-research/research-prompts/youtube-research-steps'

export function YoutubeResearchPromptPanel({ research }: { research: YoutubeResearch | null }) {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const projectRequest = useProjectData(projectId)
  const collectionRequest = useYoutubeCollectionData(projectId)

  const requests = [competitorsRequest, projectRequest, collectionRequest]
  if (requests.some((request) => request.state.isLoading)) return null

  const list = competitorsRequest.state.data
  const collection = collectionRequest.state.data
  const approvedCompetitorNames = list ? listApprovedCompetitorNames(list) : []

  return (
    <ResearchPromptPanel>
      {!list ? (
        <CompetitorsUnavailable onRetry={() => competitorsRequest.actions.refetch()} />
      ) : list.approval !== CompetitorApproval.APPROVED ? (
        <ResearchPromptsLocked reason="Aprove a lista de concorrentes para liberar a pesquisa." />
      ) : approvedCompetitorNames.length === 0 ? (
        <ResearchPromptsLocked reason="A lista aprovada não tem nenhum concorrente para pesquisar." />
      ) : collection === undefined ? (
        <CollectionUnavailable onRetry={() => collectionRequest.actions.refetch()} />
      ) : (
        <YoutubeResearchSteps
          projectName={projectRequest.state.data?.name ?? projectId}
          approvedCompetitorNames={approvedCompetitorNames}
          collection={collection}
          research={research}
        />
      )}
    </ResearchPromptPanel>
  )
}
