import type { Competitor } from '@/api/models/competitor'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { API_URL } from '@/core/config'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { ResearchAnalysisStep } from '@/pages/channel/linkedin/components/research-analysis-step'
import { ResearchCollectStep } from '@/pages/channel/linkedin/components/research-collect-step'
import { buildAnalysisStatus } from '@/pages/channel/linkedin/utils/analysis-status'
import { buildAnalysisPrompt } from '@/pages/channel/linkedin/utils/build-analysis-prompt'
import { buildGrokPrompt } from '@/pages/channel/linkedin/utils/build-grok-prompt'
import { GROK_PROMPT_TEMPLATE } from '@/pages/channel/linkedin/utils/grok-prompt-template'
import { buildResearchStatus } from '@/pages/channel/linkedin/utils/research-status'
import { STATUS_UNAVAILABLE_TEXT } from '@/pages/channel/linkedin/utils/research-texts'

type ResearchStatusPanelProps = {
  projectId: string
  approved: Competitor[]
  fetched: LinkedinCompetitorHttp[]
  hasError: boolean
  analysis: UseLinkedinAnalysisDataResult
}

export function ResearchStatusPanel({ projectId, approved, fetched, hasError, analysis }: ResearchStatusPanelProps) {
  const projectRequest = useProjectData(projectId)

  if (projectRequest.state.isLoading) return null

  const status = buildResearchStatus(approved, fetched)
  const projectName = projectRequest.state.data?.name ?? projectId
  const promptText = buildAnalysisPrompt({ projectName, projectId, status, apiUrl: API_URL })
  const analysisStatus = buildAnalysisStatus({ request: analysis.state, latestCollectedAt: status.latestCollectedAt })
  const grokPromptText = buildGrokPrompt({ template: GROK_PROMPT_TEMPLATE, projectId, apiUrl: API_URL })

  return (
    <section
      aria-label="Status da pesquisa e próximo passo"
      data-secao="Status da pesquisa"
      className="grid gap-2.5 rounded-3 bg-card p-4 shadow-2"
    >
      <h2 className="font-brand text-[16px] font-extrabold tracking-[-0.02em]">Status da pesquisa e próximo passo</h2>
      {hasError ? (
        <p data-aviso="status-indisponivel" className="text-[13.5px] text-attention">
          {STATUS_UNAVAILABLE_TEXT}
        </p>
      ) : (
        <div className="grid grid-cols-2 items-start gap-3 max-[819px]:grid-cols-1">
          <ResearchCollectStep status={status} grokPromptText={grokPromptText} />
          <ResearchAnalysisStep status={status} analysisStatus={analysisStatus} promptText={promptText} />
        </div>
      )}
    </section>
  )
}
