import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useLinkedinCompetitorsFullData } from '@/layout/hooks/api/use-linkedin-competitors-full-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { ResearchAnalysisStep } from '@/pages/channel/linkedin/components/research-analysis-step'
import { ResearchCollectStep } from '@/pages/channel/linkedin/components/research-collect-step'
import { buildAnalysisPrompt } from '@/pages/channel/linkedin/utils/build-analysis-prompt'
import { buildResearchStatus } from '@/pages/channel/linkedin/utils/research-status'

type ResearchStatusPanelProps = {
  projectId: string
}

export function ResearchStatusPanel({ projectId }: ResearchStatusPanelProps) {
  const projectRequest = useProjectData(projectId)
  const competitorsRequest = useCompetitorsData(projectId)
  const fullRequest = useLinkedinCompetitorsFullData({ projectId, enabled: true })

  if (projectRequest.state.isLoading || competitorsRequest.state.isLoading || fullRequest.state.isLoading) return null

  const approved = competitorsRequest.state.data?.competitors ?? []
  const status = buildResearchStatus(approved, fullRequest.state.competitors)
  const projectName = projectRequest.state.data?.name ?? projectId
  const promptText = buildAnalysisPrompt({ projectName, projectId, status })

  return (
    <section
      aria-label="Status da pesquisa e próximo passo"
      data-secao="Status da pesquisa"
      className="grid gap-3 rounded-3 bg-card p-5 shadow-2"
    >
      <h2 className="font-brand text-[22px] font-extrabold tracking-[-0.02em]">Status da pesquisa e próximo passo</h2>
      <ResearchCollectStep status={status} />
      <ResearchAnalysisStep status={status} promptText={promptText} />
    </section>
  )
}
