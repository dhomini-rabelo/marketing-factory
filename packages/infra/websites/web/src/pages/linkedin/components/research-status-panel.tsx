import type { Competitor } from '@/api/models/competitor'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { API_URL } from '@/core/config'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { useProjectData } from '@/layout/hooks/api/use-project-data'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { ResearchAnalysisStep } from '@/pages/linkedin/components/research-analysis-step'
import { ResearchCollectStep } from '@/pages/linkedin/components/research-collect-step'
import { buildAnalysisStatus } from '@/pages/linkedin/utils/analysis-status'
import { buildAnalysisPrompt } from '@/pages/linkedin/utils/build-analysis-prompt'
import { buildGrokPrompt } from '@/pages/linkedin/utils/build-grok-prompt'
import { GROK_PROMPT_TEMPLATE } from '@/pages/linkedin/utils/grok-prompt-template'
import { buildResearchStatus } from '@/pages/linkedin/utils/research-status'
import { getNextStep } from '@/pages/linkedin/utils/research-steps'
import { STATUS_UNAVAILABLE_TEXT } from '@/pages/linkedin/utils/research-texts'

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
  const nextStep = getNextStep(status.state, analysisStatus.state)

  return (
    <ResearchPromptPanel>
      {hasError ? (
        <p data-aviso="status-indisponivel" className="text-[13.5px] text-attention">
          {STATUS_UNAVAILABLE_TEXT}
        </p>
      ) : (
        <ResearchStepGrid>
          <ResearchCollectStep status={status} grokPromptText={grokPromptText} isNextStep={nextStep === 'collection'} />
          <ResearchAnalysisStep
            status={status}
            analysisStatus={analysisStatus}
            promptText={promptText}
            isNextStep={nextStep === 'analysis'}
          />
        </ResearchStepGrid>
      )}
    </ResearchPromptPanel>
  )
}
