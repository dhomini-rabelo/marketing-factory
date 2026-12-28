import { useParams } from 'react-router'
import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { API_URL } from '@/core/config'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard, type ResearchStepState } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'
import { getTiktokStepInstructions } from '@/pages/channel/tiktok/utils/research-steps'
import { describeRoundNotice } from '@/pages/channel/tiktok/utils/round-notice'

type AnalysisStepProps = {
  state: ResearchStepState
  openRound?: TiktokRoundDetails
}

export function AnalysisStep({ state, openRound }: AnalysisStepProps) {
  const { projectId = '' } = useParams()
  const scriptVersion = openRound ? openRound.data.scriptVersion : 2

  return (
    <ResearchStepCard title="2 · Analisar" state={state} isNextStep={false}>
      {state === 'loading' ? (
        <ResearchStepInstruction>O prompt aparece quando a rodada abrir.</ResearchStepInstruction>
      ) : (
        <>
          <ResearchStepInstruction>{getTiktokStepInstructions(openRound).analysis}</ResearchStepInstruction>
          <ResearchPromptBox
            promptText={buildAnalysisPrompt({ projectId, apiUrl: API_URL, scriptVersion })}
            promptLabel="Prompt da análise"
            copyLabel="Copiar prompt"
            copyVariant="secondary"
          >
            {openRound && (
              <p className="text-[13px] text-ink-2">
                {describeRoundNotice(openRound.status, openRound.missingQueries.length)}
              </p>
            )}
          </ResearchPromptBox>
        </>
      )}
    </ResearchStepCard>
  )
}
