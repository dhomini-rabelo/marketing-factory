import { TiktokRoundStatus, type TiktokRoundDetails } from '@/api/models/tiktok'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'

export function getTiktokStepState(hasRounds: boolean, openRound: TiktokRoundDetails | undefined): ResearchStepState {
  if (!hasRounds) return 'not-done'
  if (!openRound) return 'loading'

  return openRound.status === TiktokRoundStatus.COMPLETE ? 'done' : 'partial'
}
