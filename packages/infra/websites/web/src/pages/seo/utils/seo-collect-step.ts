import { SeoRoundStatus, type SeoRoundSummary } from '@/api/models/seo'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'

export function resolveSeoCollectState(latestRound: SeoRoundSummary | undefined): ResearchStepState {
  if (!latestRound) return 'not-done'

  return latestRound.status === SeoRoundStatus.PARTIAL ? 'partial' : 'done'
}
