import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { AnalysisStep } from '@/pages/channel/tiktok/components/start/analysis-step'
import { ScriptStep } from '@/pages/channel/tiktok/components/start/script-step'
import { getTiktokStepState } from '@/pages/channel/tiktok/utils/research-steps'

type TiktokResearchStepsProps = {
  hasRounds: boolean
  openRound?: TiktokRoundDetails
  onOpenScript: () => void
}

export function TiktokResearchSteps({ hasRounds, openRound, onOpenScript }: TiktokResearchStepsProps) {
  const state = getTiktokStepState(hasRounds, openRound)

  return (
    <ResearchPromptPanel>
      <ResearchStepGrid>
        <ScriptStep state={state} openRound={openRound} onOpenScript={onOpenScript} />
        <AnalysisStep state={state} openRound={openRound} />
      </ResearchStepGrid>
    </ResearchPromptPanel>
  )
}
