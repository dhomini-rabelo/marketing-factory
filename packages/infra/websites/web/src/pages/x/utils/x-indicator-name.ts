import {
  X_APPROACH_LABELS,
  X_CTA_LABELS,
  X_DESTINATION_LABELS,
  X_DURATION_LABELS,
  X_FORMAT_LABELS,
  X_OPENING_LABELS,
  X_PLACEMENT_LABELS,
  X_SIGNAL_KIND_LABELS,
  X_STANCE_LABELS,
} from './x-labels'
import { buildXCompetitorTab, X_CREATORS_TAB, X_OVERVIEW_TAB, type XTab } from './x-tab'

const METRIC_NAMES: Record<string, string> = {
  followers: 'Seguidores',
  postsPerWeek: 'Posts por semana',
  medianInteractions: 'Interações (mediana)',
  medianViews: 'Visualizações (mediana)',
  medianBookmarks: 'Salvos (mediana)',
  posts: 'Posts',
  share: 'Fatia dos posts',
  yield: 'Rendimento',
  bookmarks: 'Salvos (mediana)',
  bestPresence: 'Presença entre os mais fortes',
  videos: 'Vídeos',
  views: 'Visualizações (mediana)',
  replies: 'Respostas (mediana)',
  bookmarksPerThousandViews: 'Salvos por mil visualizações',
}

const GROUPS: Record<string, { name: string; labels: Record<string, string> }> = {
  opening: { name: 'abertura', labels: X_OPENING_LABELS },
  format: { name: 'formato', labels: X_FORMAT_LABELS },
  ctaType: { name: 'chamada', labels: X_CTA_LABELS },
  theme: { name: 'tema', labels: {} },
  duration: { name: 'duração', labels: X_DURATION_LABELS },
  destination: { name: 'destino', labels: X_DESTINATION_LABELS },
  placement: { name: 'posição do link', labels: X_PLACEMENT_LABELS },
}

const BOUND_NAMES: Record<string, string> = { low: 'menor valor', high: 'maior valor' }

const SHARED_SCOPES: Record<string, string> = {
  all: 'todos os concorrentes',
  category: 'categoria',
  creators: 'criadores',
}

export function nameXIndicator(key: string): string {
  const [scope, ...parts] = key.split('/').map(decodeXKeyPart)

  if (scope === 'baseline') {
    return `Régua de partida: ${METRIC_NAMES[parts[0]]}, ${BOUND_NAMES[parts[1]]}`
  }

  const isCompetitor = scope === 'competitor'
  const owner = isCompetitor ? parts[0] : SHARED_SCOPES[scope]
  const name = nameXMeasure(isCompetitor ? parts.slice(1) : parts)
  return name && owner ? `${name} · ${owner}` : key
}

export function getXIndicatorTab(key: string): XTab {
  const [scope, name] = key.split('/').map(decodeXKeyPart)

  if (scope === 'competitor') {
    return buildXCompetitorTab(name)
  }

  return scope === 'creators' ? X_CREATORS_TAB : X_OVERVIEW_TAB
}

function nameXMeasure(parts: string[]): string | null {
  const [family, first, second, third] = parts

  if (family === 'group') {
    const group = GROUPS[first]
    return `${METRIC_NAMES[third]} · ${group.name} ${group.labels[second] ?? second}`
  }

  if (family === 'signals') {
    return nameXSignalMeasure(parts.slice(1))
  }

  if (family === 'mentions') {
    return `Menções com tom ${findXLabel(X_STANCE_LABELS, second)}`
  }

  if (family === 'year') {
    return first === 'topInteractions'
      ? 'Melhor post em 12 meses'
      : `Trimestres no topo · ${GROUPS[first].name} ${GROUPS[first].labels[second] ?? second}`
  }

  if (family === 'approach') {
    return `${METRIC_NAMES[second]} · ${findXLabel(X_APPROACH_LABELS, first)}`
  }

  return METRIC_NAMES[family] ?? null
}

function nameXSignalMeasure([family, value, measure]: string[]): string {
  if (family === 'replyRate') {
    return value ? `Respostas da marca sobre ${value}` : 'Respostas da marca'
  }

  if (family === 'kind') {
    return `Sinais do tipo ${findXLabel(X_SIGNAL_KIND_LABELS, value)}`
  }

  return measure === 'share' ? `Fatia dos sinais sobre ${value}` : `Sinais sobre ${value}`
}

function findXLabel(labels: Record<string, string>, value: string): string {
  return labels[value] ?? value
}

function decodeXKeyPart(part: string): string {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}
