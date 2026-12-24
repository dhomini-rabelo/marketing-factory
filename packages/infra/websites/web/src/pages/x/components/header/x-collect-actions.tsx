import type { XRoundSummary } from '@/api/models/x'
import { CompetitorApproval } from '@/api/models/competitor'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XCopyPrompt } from '@/pages/x/components/header/x-copy-prompt'
import { XNewCollection } from '@/pages/x/components/header/x-new-collection'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { canStartNewXCollection, describeXPromptChoice } from '@/pages/x/utils/x-round-state'

type XCollectActionsProps = {
  rounds: XRoundSummary[]
}

export function XCollectActions({ rounds }: XCollectActionsProps) {
  const { projectId } = useXRound()
  const competitorsRequest = useCompetitorsData(projectId)
  const approval = competitorsRequest.state.data?.approval
  const isLocked = approval !== undefined && approval !== CompetitorApproval.APPROVED
  const choice = chooseXPrompt(rounds, { startNew: false })

  return (
    <div data-secao="coleta" className="flex flex-wrap items-start gap-3 sm:ml-auto">
      <div>
        {isLocked ? (
          <button
            type="button"
            disabled
            className="w-56 cursor-not-allowed rounded-2 bg-[#d9d9d6] p-[11px] text-sm font-bold text-ink-3"
          >
            Copiar prompt
          </button>
        ) : (
          <XCopyPrompt
            promptText={buildXChoicePrompt(choice, projectId)}
            label="Copiar prompt"
            variant="primary"
          />
        )}
        <p className="mt-1 text-xs text-ink-2">
          {isLocked
            ? 'Aprove a lista de concorrentes para liberar'
            : describeXPromptChoice(choice)}
        </p>
      </div>
      {canStartNewXCollection(rounds) && (
        <XNewCollection rounds={rounds} isLocked={isLocked} />
      )}
    </div>
  )
}
