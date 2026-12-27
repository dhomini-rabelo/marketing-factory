import type { XRoundSummary } from '@/api/models/x'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XCopyPrompt } from '@/pages/x/components/header/x-copy-prompt'
import { XDisabledCopyButton } from '@/pages/x/components/header/x-disabled-copy-button'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XNewCollectionProps = {
  rounds: XRoundSummary[]
  isDisabled: boolean
}

const LABEL = 'Começar nova coleta'

export function XNewCollection({ rounds, isDisabled }: XNewCollectionProps) {
  const { projectId } = useXRound()
  const choice = chooseXPrompt(rounds, { startNew: true })

  return (
    <div className="min-w-0 sm:w-56">
      {isDisabled ? (
        <XDisabledCopyButton label={LABEL} />
      ) : (
        <XCopyPrompt
          promptText={buildXChoicePrompt(choice, projectId)}
          label={LABEL}
          variant="secondary"
        />
      )}
      <p className="mt-1 text-xs text-ink-2">A coleta parcial fica guardada. Nada é apagado.</p>
    </div>
  )
}
