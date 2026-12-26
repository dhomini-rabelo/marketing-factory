import type { Certainty, ResearchEvidence, ResearchSpace } from '@/api/models/research'

export const NOT_FOUND_TEXT = 'não achado nas páginas abertas'

export const OPEN_ROW_NOTE = 'abra a linha para ver as fontes'

export const UNSTATED_MARKET_LABEL = 'país não informado'

export const CERTAINTY_LABELS: Record<Certainty, string> = { high: 'alta', medium: 'média', low: 'baixa' }

export const EVIDENCE_KIND_LABELS: Record<ResearchEvidence['kind'], string> = {
  video: 'vídeo',
  comment: 'comentário',
  page: 'página',
  sample_count: 'contagem da amostra',
}

export const EVIDENCE_LANGUAGE_LABELS: Record<ResearchEvidence['language'], string> = {
  pt: 'em português',
  en: 'em inglês',
  other: 'em outro idioma',
}

export const WARNING_LABELS: Record<ResearchEvidence['warnings'][number], string> = {
  search_only: 'lido só no resultado de busca',
  unverified_quote: 'frase não conferida na página',
  approximate_date: 'data aproximada',
  market_from_language: 'mercado deduzido do idioma',
}

export const SPACE_MISSING_LABELS: Record<ResearchSpace['missing'], string> = {
  promise: 'falta promessa',
  content: 'falta conteúdo',
  answer: 'falta resposta',
}
