import { useState } from 'react'
import type { InstagramCollectionProgress } from '@/api/models/instagram'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { AccountRiskWarning } from '@/pages/instagram/components/collection-steps/account-risk-warning'
import { LockedPrompt } from '@/pages/instagram/components/collection-steps/locked-prompt'
import { StepNotes } from '@/pages/instagram/components/collection-steps/step-notes'
import { StepDestination, type CollectionStep } from '@/pages/instagram/utils/collection-steps'
import { getStepState, isNextStep, type StepProgressSummary } from '@/pages/instagram/utils/step-progress'

type StepCardProps = {
  step: CollectionStep
  prompt: string
  progress: InstagramCollectionProgress | null
  summary: StepProgressSummary | null
}

export function StepCard({ step, prompt, progress, summary }: StepCardProps) {
  const needsAcceptance = step.destination === StepDestination.GROK
  const [hasAccepted, setHasAccepted] = useState(false)
  const isNext = isNextStep({ progress, stepNumber: step.number })
  const notes = <StepNotes step={step} summary={summary} />

  function handleToggleAcceptance() {
    setHasAccepted(!hasAccepted)
  }

  return (
    <ResearchStepCard
      title={`${step.number} · ${step.title}`}
      state={getStepState({ progress, stepNumber: step.number })}
      isNextStep={isNext}
    >
      <ResearchStepInstruction>{step.instruction}</ResearchStepInstruction>
      {needsAcceptance && <AccountRiskWarning hasAccepted={hasAccepted} onToggle={handleToggleAcceptance} />}
      {needsAcceptance && !hasAccepted ? (
        <LockedPrompt stepNumber={step.number}>{notes}</LockedPrompt>
      ) : (
        <ResearchPromptBox
          promptText={prompt}
          promptLabel={`Prompt da etapa ${step.number}`}
          copyLabel={`Copiar prompt ${step.number}`}
          copyVariant={isNext ? 'primary' : 'secondary'}
        >
          {notes}
        </ResearchPromptBox>
      )}
    </ResearchStepCard>
  )
}
