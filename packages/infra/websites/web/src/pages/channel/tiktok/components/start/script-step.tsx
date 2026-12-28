import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { ResearchStepCard, type ResearchStepState } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { Button } from '@/layout/components/ui/button'
import { getTiktokStepInstructions } from '@/pages/channel/tiktok/utils/research-steps'

type ScriptStepProps = {
  state: ResearchStepState
  openRound?: TiktokRoundDetails
  onOpenScript: () => void
}

export function ScriptStep({ state, openRound, onOpenScript }: ScriptStepProps) {
  const isNextStep = state === 'not-done' || state === 'partial'

  return (
    <ResearchStepCard title="1 · Salvar as páginas" state={state} isNextStep={isNextStep}>
      <ResearchStepInstruction>{getTiktokStepInstructions(openRound).script}</ResearchStepInstruction>
      {state !== 'loading' && (
        <Button
          type="button"
          variant={isNextStep ? 'primary' : 'secondary'}
          className="justify-self-start px-4 py-2"
          onClick={onOpenScript}
        >
          Ver o roteiro
        </Button>
      )}
    </ResearchStepCard>
  )
}
