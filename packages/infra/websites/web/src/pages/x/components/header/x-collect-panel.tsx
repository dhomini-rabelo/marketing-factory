import { useParams } from 'react-router'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchPromptsLocked } from '@/layout/components/research/research-prompts-locked'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { useXRoundsData } from '@/layout/hooks/api/use-x-rounds-data'
import { XCollectPrompts } from '@/pages/x/components/header/x-collect-prompts'
import { useXCollectAccess, XCollectAccess } from '@/pages/x/hooks/use-x-collect-access'
import { getXCollectState } from '@/pages/x/utils/x-round-state'

export function XCollectPanel() {
  const { projectId = '' } = useParams()
  const { state: roundsState } = useXRoundsData({ projectId, enabled: true })
  const { state } = useXCollectAccess(projectId)
  const rounds = roundsState.data

  if (!rounds) {
    return null
  }

  if (state.access === XCollectAccess.LOCKED) {
    return (
      <ResearchPromptPanel>
        <ResearchPromptsLocked reason="Aprove a lista de concorrentes para liberar a pesquisa." />
      </ResearchPromptPanel>
    )
  }

  const collectState = getXCollectState(rounds)

  return (
    <ResearchPromptPanel>
      <ResearchStepGrid>
        <ResearchStepCard
          title="1 · Coletar e analisar"
          state={collectState}
          isNextStep={collectState !== 'done'}
        >
          <ResearchStepInstruction>Cole no Grok bot.</ResearchStepInstruction>
          <XCollectPrompts rounds={rounds} />
        </ResearchStepCard>
      </ResearchStepGrid>
    </ResearchPromptPanel>
  )
}
