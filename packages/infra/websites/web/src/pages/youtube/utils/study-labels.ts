import type {
  Certainty,
  CompetitorsChapter,
  ContentChapter,
  CustomersChapter,
  ChannelChapter,
  EvidenceMarket,
  MarketChapter,
  OpportunitiesChapter,
  StudyEvidence,
  StudyMarket,
} from '@/api/models/youtube-research-chapters'

export const NOT_FOUND_TEXT = 'não achado nas páginas abertas'

export const STUDY_MARKETS: StudyMarket[] = ['brazil', 'abroad']

export const MARKET_LABELS: Record<StudyMarket, string> = { brazil: 'Brasil', abroad: 'Exterior' }

export const EVIDENCE_MARKET_LABELS: Record<EvidenceMarket, string> = { ...MARKET_LABELS, unstated: 'país não informado' }

export const CERTAINTY_LABELS: Record<Certainty, string> = { high: 'alta', medium: 'média', low: 'baixa' }

export const EVIDENCE_KIND_LABELS: Record<StudyEvidence['kind'], string> = {
  video: 'vídeo',
  comment: 'comentário',
  page: 'página',
  sample_count: 'contagem da amostra',
}

export const EVIDENCE_LANGUAGE_LABELS: Record<StudyEvidence['language'], string> = {
  pt: 'em português',
  en: 'em inglês',
  other: 'em outro idioma',
}

export const WARNING_LABELS: Record<StudyEvidence['warnings'][number], string> = {
  search_only: 'lido só no resultado de busca',
  unverified_quote: 'frase não conferida na página',
  approximate_date: 'data aproximada',
  market_from_language: 'mercado deduzido do idioma',
}

export const RULE_SUBJECT_LABELS: Record<MarketChapter['rules'][number]['subject'], string> = {
  recording: 'Gravação de reunião',
  creator_advertising: 'Publicidade com criadores',
}

export const RULE_ORIGIN_LABELS: Record<MarketChapter['rules'][number]['origin'], string> = {
  law: 'lei',
  court: 'decisão judicial',
  official_guide: 'guia oficial',
  third_party: 'leitura de terceiro',
}

export const USED_BY_LABELS: Record<CustomersChapter['vocabulary'][number]['usedBy'], string> = {
  customer: 'cliente',
  brand: 'marca',
  press: 'imprensa',
}

export const PROMISE_REACH_TITLES: Record<CompetitorsChapter['promises'][number]['reach'], string> = {
  all: 'Todas prometem',
  several: 'Várias prometem',
  one: 'Só uma promete',
  none: 'Nenhuma promete',
}

export const OPEN_ROW_NOTE = 'abra a linha para ver as fontes'

export const FOR_BUSINESSES_LABELS: Record<ChannelChapter['cases'][number]['forBusinesses'], string> = {
  yes: 'sim',
  no: 'não',
  unstated: 'não informado',
}

export const THEME_DIRECTION_LABELS: Record<ContentChapter['themes'][number]['direction'], string> = {
  growing: 'em alta',
  falling: 'em queda',
  saturated: 'saturado',
  unclear: 'sem direção clara',
}

export const SPACE_MISSING_LABELS: Record<OpportunitiesChapter['spaces'][number]['missing'], string> = {
  promise: 'falta promessa',
  content: 'falta conteúdo',
  answer: 'falta resposta',
}
