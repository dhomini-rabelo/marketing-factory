import type {
  YoutubeCommentKind,
  YoutubeLanguage,
  YoutubeSearchOccupant,
  YoutubeStatementKind,
  YoutubeVideoType,
} from '@/api/models/youtube-research'

export const LANGUAGE_LABELS: Record<YoutubeLanguage, string> = {
  pt: 'português',
  en: 'inglês',
  other: 'outro idioma',
}

export const VIDEO_TYPE_LABELS: Record<YoutubeVideoType, string> = {
  tutorial: 'Tutorial',
  review: 'Resenha',
  comparison: 'Comparação',
  list: 'Lista',
  demo: 'Demonstração',
  news: 'Notícia',
  institutional: 'Institucional',
  use_case: 'Exemplo de uso',
  other: 'Outro',
}

export const OCCUPANT_LABELS: Record<YoutubeSearchOccupant, string> = {
  creator: 'Criadores',
  unclassified: 'Canais não classificados',
  official: 'Oficial dos concorrentes',
  category: 'Outras empresas do ramo',
}

export const STATEMENT_KIND_LABELS: Record<YoutubeStatementKind, string> = {
  praise: 'Elogio',
  criticism: 'Crítica',
  price: 'Preço',
  privacy: 'Privacidade',
  pain: 'Dor',
  feature_request: 'Pedido de recurso',
}

export const COMMENT_KIND_LABELS: Record<YoutubeCommentKind, string> = {
  question: 'Perguntas',
  usage: 'Relatos de uso',
  praise: 'Elogios',
  criticism: 'Críticas',
  request: 'Pedidos',
  objection: 'Objeções',
}
