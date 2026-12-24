import type { CollectionState } from '@/pages/channel/linkedin/utils/research-status'

export const GROK_PROMPT_PATH = 'docs/pesquisa-linkedin/prompt-grok.md'
export const ANALYSIS_METHOD_PATH = 'docs/pesquisa-linkedin/analise-claude.md'
export const COLLECTIONS_PATH = 'docs/pesquisa-linkedin/coletas'

export const COLLECTION_STATE_LABELS: Record<CollectionState, string> = {
  'not-done': 'Não feita',
  partial: 'Parcial',
  complete: 'Completa',
}

export const COLLECTION_STATE_CLASSES: Record<CollectionState, string> = {
  'not-done': 'bg-[#fffaf1] text-attention',
  partial: 'bg-[#fffaf1] text-attention',
  complete: 'bg-support-soft text-support',
}

export const STATUS_UNAVAILABLE_TEXT =
  'Não foi possível ler o status da pesquisa agora: a lista de concorrentes ou os dados da coleta falharam ao carregar. Recarregue a página.'
