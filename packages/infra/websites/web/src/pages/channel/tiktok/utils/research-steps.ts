import { TiktokRoundStatus, type TiktokRoundDetails } from '@/api/models/tiktok'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'

const PAGES_STEP_INSTRUCTIONS = {
  script: 'Salve as páginas e faça as consultas do roteiro.',
  analysis: 'Cole no Claude, com a pasta das páginas e as anotações.',
}

const QUERIES_STEP_INSTRUCTIONS = {
  script: 'Rodada antiga, sem páginas: faça as consultas do roteiro.',
  analysis: 'Cole no Claude, com as anotações.',
}

export function getTiktokStepInstructions(openRound: TiktokRoundDetails | undefined) {
  return openRound && openRound.data.scriptVersion !== 2 ? QUERIES_STEP_INSTRUCTIONS : PAGES_STEP_INSTRUCTIONS
}

export function getTiktokStepState(hasRounds: boolean, openRound: TiktokRoundDetails | undefined): ResearchStepState {
  if (!hasRounds) return 'not-done'
  if (!openRound) return 'loading'

  return openRound.status === TiktokRoundStatus.COMPLETE ? 'done' : 'partial'
}
