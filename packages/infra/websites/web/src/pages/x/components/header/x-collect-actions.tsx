import type { XRoundSummary } from '@/api/models/x'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XCopyPrompt } from '@/pages/x/components/header/x-copy-prompt'
import { XDisabledCopyButton } from '@/pages/x/components/header/x-disabled-copy-button'
import { XListFailure } from '@/pages/x/components/header/x-list-failure'
import { XNewCollection } from '@/pages/x/components/header/x-new-collection'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXCollectAccess, XCollectAccess } from '@/pages/x/hooks/use-x-collect-access'
import { canStartNewXCollection, describeXPromptChoice } from '@/pages/x/utils/x-round-state'

type XCollectActionsProps = {
  rounds: XRoundSummary[]
}

export function XCollectActions({ rounds }: XCollectActionsProps) {
  const { projectId } = useXRound()
  const { state, actions } = useXCollectAccess(projectId)
  const isDisabled = state.access !== XCollectAccess.OPEN
  const choice = chooseXPrompt(rounds, { startNew: false })

  return (
    <div data-secao="coleta" className="grid w-full grid-cols-2 items-start gap-3 sm:ml-auto sm:flex sm:w-auto">
      <div className="min-w-0 sm:w-56">
        {isDisabled ? (
          <XDisabledCopyButton label="Copiar prompt" />
        ) : (
          <XCopyPrompt
            promptText={buildXChoicePrompt(choice, projectId)}
            label="Copiar prompt"
            variant="primary"
          />
        )}
        {state.access === XCollectAccess.FAILED ? (
          <XListFailure onRetry={actions.retry} />
        ) : (
          <p className="mt-1 text-xs text-ink-2">
            {state.access === XCollectAccess.LOCKED
              ? 'Aprove a lista de concorrentes para liberar'
              : describeXPromptChoice(choice)}
          </p>
        )}
      </div>
      {canStartNewXCollection(rounds) && (
        <XNewCollection rounds={rounds} isDisabled={isDisabled} />
      )}
    </div>
  )
}
