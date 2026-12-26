import { useParams } from 'react-router'
import { CompetitorApproval } from '@/api/models/competitor'
import type { MarketResearch } from '@/api/models/market-research'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchPromptsLocked } from '@/layout/components/research/research-prompts-locked'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { listApprovedCompetitorNames } from '@/layout/utils/research/list-approved-competitor-names'
import { CompetitorsUnavailable } from '@/pages/project-home/components/advanced-research/research-prompts/competitors-unavailable'
import { MarketResearchSteps } from '@/pages/project-home/components/advanced-research/research-prompts/market-research-steps'

export function MarketResearchPromptPanel({ chapters }: { chapters: MarketResearch['chapters'] | null }) {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const projectRequest = useProjectData(projectId)

  if (competitorsRequest.state.isLoading || projectRequest.state.isLoading) return null

  const list = competitorsRequest.state.data

  function renderContent() {
    if (!list) return <CompetitorsUnavailable onRetry={() => competitorsRequest.actions.refetch()} />

    if (list.approval !== CompetitorApproval.APPROVED) {
      return <ResearchPromptsLocked reason="Aprove a lista de concorrentes para liberar a pesquisa." />
    }

    if (listApprovedCompetitorNames(list).length === 0) {
      return <ResearchPromptsLocked reason="A lista aprovada não tem nenhum concorrente para pesquisar." />
    }

    return (
      <MarketResearchSteps
        projectName={projectRequest.state.data?.name ?? projectId}
        list={list}
        chapters={chapters}
      />
    )
  }

  return <ResearchPromptPanel>{renderContent()}</ResearchPromptPanel>
}
