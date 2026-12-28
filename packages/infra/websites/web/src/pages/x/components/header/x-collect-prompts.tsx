import { useParams } from 'react-router'
import type { XRoundSummary } from '@/api/models/x'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepGrid } from '@/layout/components/research/research-step-grid'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XDisabledCopyButton } from '@/pages/x/components/header/x-disabled-copy-button'
import { XListFailure } from '@/pages/x/components/header/x-list-failure'
import { useXCollectAccess, XCollectAccess } from '@/pages/x/hooks/use-x-collect-access'
import {
  X_COPY_PROMPT_LABEL,
  X_NEW_COLLECTION_LABEL,
} from '@/pages/x/utils/x-collect-labels'
import { describeXPromptTime } from '@/pages/x/utils/x-collect-time'
import {
  canStartNewXCollection,
  describeXPromptChoice,
  getXCollectState,
  sortXRounds,
} from '@/pages/x/utils/x-round-state'

type XCollectPromptsProps = {
  rounds: XRoundSummary[]
}

export function XCollectPrompts({ rounds }: XCollectPromptsProps) {
  const { projectId = '' } = useParams()
  const { state, actions } = useXCollectAccess(projectId)
  const isOpen = state.access === XCollectAccess.OPEN
  const sortedRounds = sortXRounds(rounds)
  const choice = chooseXPrompt(sortedRounds, { startNew: false })
  const competitorNames = state.list?.competitors.map((competitor) => competitor.name) ?? []
  const time = describeXPromptTime({ rounds, choice, competitorNames })

  return (
    <>
      {time && <ResearchStepInstruction>{time}</ResearchStepInstruction>}
      <ResearchStepGrid>
        {isOpen ? (
          <ResearchPromptBox
            promptText={buildXChoicePrompt(choice, projectId)}
            promptLabel="Prompt da coleta do X"
            copyLabel={X_COPY_PROMPT_LABEL}
            copyVariant={getXCollectState(rounds) === 'done' ? 'secondary' : 'primary'}
          >
            <p className="text-xs text-ink-2">O prompt {describeXPromptChoice(choice)}.</p>
          </ResearchPromptBox>
        ) : (
          <XDisabledCopyButton label={X_COPY_PROMPT_LABEL} />
        )}
        {canStartNewXCollection(rounds) &&
          (isOpen ? (
            <ResearchPromptBox
              promptText={buildXChoicePrompt(
                chooseXPrompt(sortedRounds, { startNew: true }),
                projectId,
              )}
              promptLabel="Prompt da nova coleta"
              copyLabel={X_NEW_COLLECTION_LABEL}
              copyVariant="secondary"
            >
              <p className="text-xs text-ink-2">A coleta parcial fica guardada. Nada é apagado.</p>
            </ResearchPromptBox>
          ) : (
            <XDisabledCopyButton label={X_NEW_COLLECTION_LABEL} />
          ))}
      </ResearchStepGrid>
      {state.access === XCollectAccess.FAILED && <XListFailure onRetry={actions.retry} />}
    </>
  )
}
