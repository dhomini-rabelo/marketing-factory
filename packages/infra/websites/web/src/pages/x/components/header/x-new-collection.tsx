import type { XRoundSummary } from '@/api/models/x'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XCopyPrompt } from '@/pages/x/components/header/x-copy-prompt'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XNewCollectionProps = {
  rounds: XRoundSummary[]
  isLocked: boolean
}

const LABEL = 'Começar nova coleta'

export function XNewCollection({ rounds, isLocked }: XNewCollectionProps) {
  const { projectId } = useXRound()
  const choice = chooseXPrompt(rounds, { startNew: true })

  return (
    <div className="max-w-56">
      {isLocked ? (
        <button
          type="button"
          disabled
          className="w-56 cursor-not-allowed rounded-2 bg-[#d9d9d6] p-[11px] text-sm font-bold text-ink-3"
        >
          {LABEL}
        </button>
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
