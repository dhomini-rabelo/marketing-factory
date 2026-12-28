import type { ResearchStepState } from '@/layout/components/research/research-step-card'
import type { AnalysisState, AnalysisStatus } from '@/pages/linkedin/utils/analysis-status'
import type { CollectionState } from '@/pages/linkedin/utils/research-status'

export const COLLECTION_CARD_STATES: Record<CollectionState, ResearchStepState> = {
  'not-done': 'not-done',
  partial: 'partial',
  complete: 'done',
}

export type ResearchNextStep = 'collection' | 'analysis' | null

export function getNextStep(collectionState: CollectionState, analysisState: AnalysisState): ResearchNextStep {
  if (collectionState === 'not-done') return 'collection'
  if (analysisState === 'not-done' || analysisState === 'outdated') return 'analysis'
  if (analysisState === 'loading') return null
  return collectionState === 'partial' ? 'collection' : null
}

export function buildAnalysisInstruction({ state, label }: AnalysisStatus, hasCollection: boolean): string {
  if (hasCollection) return 'Cole no Claude Code.'
  if (state === 'done' || state === 'outdated') return `${label}. Para refazer, colete ao menos um concorrente no passo 1.`
  return 'Falta coletar ao menos um concorrente no passo 1.'
}
