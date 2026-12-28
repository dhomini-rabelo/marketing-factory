import type { ResearchStepState } from '@/layout/components/research/research-step-card'
import type { AnalysisStatus } from '@/pages/linkedin/utils/analysis-status'
import type { CollectionState } from '@/pages/linkedin/utils/research-status'

export const COLLECTION_CARD_STATES: Record<CollectionState, ResearchStepState> = {
  'not-done': 'not-done',
  partial: 'partial',
  complete: 'done',
}

export function buildAnalysisInstruction({ state, label }: AnalysisStatus, hasCollection: boolean): string {
  if (hasCollection) return 'Cole no Claude Code.'
  if (state === 'done' || state === 'outdated') return `${label}. Para refazer, colete ao menos um concorrente no passo 1.`
  return 'Falta coletar ao menos um concorrente no passo 1.'
}
