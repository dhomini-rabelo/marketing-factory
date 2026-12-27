import type { XCompetitor } from '@/api/models/x'
import { XCoverageStatus, XPostSource, XSearchMethod } from '@/api/models/x-competitor'
import { X_COVERAGE_LABELS } from '@/pages/x/utils/x-year'

const WEEK_DAYS = 7

export type XWeek = {
  start: string
  end: string
  count: number
  isIncomplete: boolean
}

export const X_SEARCH_METHOD_LABELS: Record<XSearchMethod, string> = {
  [XSearchMethod.TOP_TAB]: 'Aba Top da busca',
  [XSearchMethod.LATEST_MIN_LIKES]: 'Aba Recentes, com mínimo de curtidas',
  [XSearchMethod.ADVANCED_FORM]: 'Formulário de busca avançada',
  [XSearchMethod.PROFILE_SCROLL]: 'Rolagem do perfil',
}

export const X_COVERAGE_SITUATION_LABELS = {
  [XCoverageStatus.DONE]: 'Procurado',
  ...X_COVERAGE_LABELS,
} as Record<XCoverageStatus, string>

const MISSING_FIELD_LABELS: Partial<Record<string, string>> = {
  profile: 'Perfil',
  positioning: 'Posicionamento',
  summary: 'Resumo',
  posts: 'Posts',
  recent: 'Posts recentes',
  coverage: 'Busca por trimestre',
  signals: 'O que o público diz',
  mentions: 'Menções',
  representatives: 'Quem fala pela empresa',
  representativeSearch: 'Busca de quem fala pela empresa',
  mentionSearches: 'Buscas de menções',
  themes: 'Temas',
  replies: 'Respostas',
  video: 'Vídeo por dentro',
  videos: 'Vídeos',
  creators: 'Criadores',
  approachNotes: 'Notas sobre os modelos de vídeo',
  outOfFilter: 'Posts fora do filtro',
  searches: 'Buscas',
  requests: 'Pedidos sem citar marca',
  searchCheck: 'Conferência da busca',
  'profile.followers': 'Seguidores',
  'profile.following': 'Seguindo',
  'profile.totalPosts': 'Total de posts da conta',
  'profile.joinedAt': 'Data de criação da conta',
  'profile.website': 'Site do perfil',
  'profile.bio': 'Bio',
  'metrics.views': 'Views',
  'metrics.bookmarks': 'Salvos',
  'posts.metrics.views': 'Views dos posts',
  'posts.metrics.bookmarks': 'Salvos dos posts',
  'posts.video': 'Vídeo dos posts',
  'posts[pinned].metrics.views': 'Visualizações do post fixado',
  'positioning.audience': 'Público-alvo no posicionamento',
  'positioning.difference': 'Diferença para os concorrentes no posicionamento',
  'recent.posts': 'Posts recentes',
}

export function getXMissingFieldLabel(field: string): string {
  return MISSING_FIELD_LABELS[field] ?? field
}

function shiftXDay(day: string, offset: number): string {
  const date = new Date(`${day}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

export function listXWeeks({ recent, posts }: Pick<XCompetitor, 'recent' | 'posts'>): XWeek[] {
  const isCutShort = recent.reachedLimit || recent.wasInterrupted
  const firstDay = (isCutShort ? recent.oldestPostRead : recent.start)?.slice(0, 10)

  if (!firstDay || !recent.end) {
    return []
  }

  const days = posts
    .filter((post) => post.source === XPostSource.RECENT && !post.isRepost)
    .map((post) => post.publishedAt.slice(0, 10))
  const weeks: XWeek[] = []

  for (let end = recent.end.slice(0, 10); end >= firstDay; end = shiftXDay(end, -WEEK_DAYS)) {
    const weekStart = shiftXDay(end, 1 - WEEK_DAYS)
    const start = weekStart < firstDay ? firstDay : weekStart
    const count = days.filter((day) => day >= start && day <= end).length
    const isOldest = start === firstDay

    weeks.push({ start, end, count, isIncomplete: isOldest && recent.reachedLimit })
  }

  return weeks
}
