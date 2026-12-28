import { useParams } from 'react-router'
import { CompetitorApproval } from '@/api/models/competitor'
import { API_URL } from '@/core/config'
import { CompetitorsUnavailable } from '@/layout/components/research/competitors-unavailable'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchPromptsLocked } from '@/layout/components/research/research-prompts-locked'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { buildSeoPrompt } from '@/layout/utils/prompts/build-seo-prompt'
import { resolveSeoCollectState } from '@/pages/seo/utils/seo-collect-step'

export function SeoCollectPanel() {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const rounds = useSeoRoundsData(projectId).state.data
  const state = resolveSeoCollectState(rounds?.find((round) => round.isLatest))
  const isNextStep = state === 'not-done'

  if (competitorsRequest.state.isLoading) return null

  const list = competitorsRequest.state.data

  function renderContent() {
    if (!list) return <CompetitorsUnavailable onRetry={() => competitorsRequest.actions.refetch()} />

    if (list.approval !== CompetitorApproval.APPROVED) {
      return <ResearchPromptsLocked reason="Aprove a lista de concorrentes para liberar a pesquisa." />
    }

    return (
      <ResearchStepGrid>
        <ResearchStepCard title="1 · Coletar e analisar" state={state} isNextStep={isNextStep}>
          <ResearchStepInstruction>Cole no Claude Code.</ResearchStepInstruction>
          {state === 'partial' && (
            <ResearchStepInstruction>
              Abre uma rodada nova. Para completar a última, use o comando no aviso dela.
            </ResearchStepInstruction>
          )}
          <ResearchPromptBox
            promptText={buildSeoPrompt({ projectId, apiUrl: API_URL })}
            promptLabel="Prompt da coleta de SEO"
            copyLabel="Copiar prompt"
            copyVariant={isNextStep ? 'primary' : 'secondary'}
          >
            <p className="text-xs text-ink-2">Quando o agente terminar, recarregue esta tela para ver a rodada.</p>
          </ResearchPromptBox>
        </ResearchStepCard>
      </ResearchStepGrid>
    )
  }

  return <ResearchPromptPanel>{renderContent()}</ResearchPromptPanel>
}
