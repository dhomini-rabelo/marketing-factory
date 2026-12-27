import type { AnalysisState } from '@/pages/channel/linkedin/utils/analysis-status'
import type { CollectionState } from '@/pages/channel/linkedin/utils/research-status'
import { RESEARCH_CHIP_TONE_CLASS_NAMES } from '@/layout/components/research/research-chip-class-names'

export const GROK_PROMPT_PATH = 'docs/pesquisa-linkedin/prompt-grok.md'
export const ANALYSIS_METHOD_PATH = 'docs/pesquisa-linkedin/analise-claude.md'
export const ANALYSIS_API_DOC_PATH = 'docs/pesquisa-linkedin/analise-api.md'
export const COLLECTIONS_PATH = 'docs/pesquisa-linkedin/coletas'

export const COLLECTION_STATE_LABELS: Record<CollectionState, string> = {
  'not-done': 'Não feita',
  partial: 'Parcial',
  complete: 'Completa',
}

export const COLLECTION_STATE_CLASSES: Record<CollectionState, string> = {
  'not-done': RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  partial: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  complete: RESEARCH_CHIP_TONE_CLASS_NAMES.done,
}

export const ANALYSIS_STATE_CHIPS: Record<AnalysisState, string | null> = {
  loading: null,
  unavailable: 'Indisponível',
  'not-done': 'Não feita',
  done: 'Feita',
  outdated: 'Desatualizada',
}

export const ANALYSIS_STATE_CLASSES: Record<AnalysisState, string> = {
  loading: '',
  unavailable: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  'not-done': RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  done: RESEARCH_CHIP_TONE_CLASS_NAMES.done,
  outdated: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
}

export const STATUS_UNAVAILABLE_TEXT =
  'Não foi possível ler o status da pesquisa agora: a lista de concorrentes ou os dados da coleta falharam ao carregar. Recarregue a página.'
