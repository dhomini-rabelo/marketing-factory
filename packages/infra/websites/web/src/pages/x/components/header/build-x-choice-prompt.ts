import { API_URL } from '@/core/config'
import {
  buildXContinuePrompt,
  buildXFinishPilotPrompt,
  buildXStartPrompt,
  type XPromptChoice,
  XPromptKind,
} from '@/layout/utils/prompts/build-x-prompt'

export function buildXChoicePrompt(choice: XPromptChoice, projectId: string): string {
  const input = { projectId, apiUrl: API_URL }

  if (choice.kind === XPromptKind.START) {
    const { pilot, replacedRoundId } = choice
    return buildXStartPrompt({ ...input, pilot, replacedRoundId })
  }

  const roundInput = { ...input, roundId: choice.roundId }

  return choice.kind === XPromptKind.FINISH_PILOT
    ? buildXFinishPilotPrompt(roundInput)
    : buildXContinuePrompt(roundInput)
}
