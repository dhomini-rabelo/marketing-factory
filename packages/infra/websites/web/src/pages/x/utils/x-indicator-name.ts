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

const MENTION_NAMES: Record<string, Record<string, string>> = {
  interest: {
    ad: 'Menções com publicidade declarada',
    affiliate: 'Menções com afiliação declarada',
    vendor: 'Menções de quem vende ferramenta',
    none_declared: 'Menções sem interesse declarado',
  },
  relation: {
    customer: 'Menções de clientes',
    former_customer: 'Menções de ex-clientes',
    evaluating: 'Menções de quem está avaliando',
    unknown: 'Menções sem relação conhecida',
  },
  brandResponse: {
    replied: 'Menções respondidas pela empresa',
    none_public: 'Menções sem resposta pública',
    not_checked: 'Menções sem resposta conferida',
    unavailable: 'Menções com resposta indisponível',
  },
  switch: {
    switched: 'Menções de quem trocou',
    threatens: 'Menções de quem ameaça trocar',
  },
  group: {
    complaints: 'Menções de queixa',
    switches: 'Menções de troca',
    comparisons: 'Menções de comparação',
    requests: 'Menções de pedido',
    praise: 'Menções de elogio',
    only_mentions: 'Menções que só citam',
  },
  replyRate: {
    all: 'Menções respondidas pela empresa, em percentual',
    complaints: 'Queixas respondidas pela empresa, em percentual',
  },
}

const PERSON_ABOUT_NAMES: Record<string, string> = {
  company: 'sobre a empresa',
  product: 'sobre o produto',
  market: 'sobre o mercado',
  other: 'sobre outro assunto',
}

const PERSON_VERSUS_NAMES: Record<string, string> = {
  views: 'Visualizações em relação à conta oficial',
  interactions: 'Interações em relação à conta oficial',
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
    return nameXMentionMeasure(parts.slice(1))
  }

  if (family === 'people') {
    return nameXPersonMeasure(parts.slice(1))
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

function nameXMentionMeasure([family, value]: string[]): string | null {
  if (family === 'stance') {
    return `Menções com tom ${findXLabel(X_STANCE_LABELS, value)}`
  }

  if (family === 'month') {
    const [year, month] = value.split('-')
    return `Menções em ${month}/${year}`
  }

  return MENTION_NAMES[family]?.[value] ?? null
}

function nameXPersonMeasure([handle, measure, value]: string[]): string | null {
  if (handle === 'active') {
    return 'Pessoas ativas'
  }

  if (measure === 'about') {
    return `Posts de @${handle} ${findXLabel(PERSON_ABOUT_NAMES, value)}`
  }

  const name = measure === 'versusBrand' ? PERSON_VERSUS_NAMES[value] : METRIC_NAMES[measure]
  return name ? `${name} de @${handle}` : null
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

export function decodeXKeyPart(part: string): string {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}
