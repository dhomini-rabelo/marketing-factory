import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import type { CellContent, OverviewColumn } from '@/pages/seo/utils/overview-columns'
import type { ConfidenceLevel } from '@/pages/seo/utils/overview-confidence'
import { readProfileNumber } from '@/pages/seo/utils/seo-profile'
import { formatDuration } from '@/pages/youtube/utils/format-youtube-values'

type YoutubeColumnInput = {
  metricKey: string
  label: string
  confidence: ConfidenceLevel
  best: OverviewColumn['best']
  rule: string
  format?: (value: number) => string
  describeDetail?: (profile: unknown) => string | null
  hasSeparator?: boolean
}

function buildColumn(input: YoutubeColumnInput): OverviewColumn {
  const format = input.format ?? formatNumber

  return {
    id: input.metricKey,
    label: input.label,
    legendName: input.label.toLowerCase(),
    metricKey: input.metricKey,
    confidence: input.confidence,
    best: input.best,
    rule: input.rule,
    hasSeparator: input.hasSeparator ?? false,
    describe: (profile, value): CellContent => ({
      main: format(value),
      detail: input.describeDetail?.(profile) ?? null,
      hint: null,
      badge: null,
      siteShare: null,
    }),
  }
}

function describeCount(profile: unknown, key: string, suffix: string): string | null {
  const count = readProfileNumber(profile, key)
  return count === null ? null : `${formatNumber(count)} ${suffix}`
}

const NO_VIDEO_LIST = 'Sem lista de vídeos do canal'
const NO_CLASSIFICATION = 'Sem vídeo de terceiros classificado'

export const CHANNEL_COLUMNS: OverviewColumn[] = [
  buildColumn({ metricKey: 'subscribers', label: 'Inscritos', confidence: 'high', best: 'max', rule: 'Inscritos não conferidos' }),
  buildColumn({
    metricKey: 'videosReported',
    label: 'Vídeos no canal',
    confidence: 'high',
    best: 'max',
    rule: 'O canal não informou o total',
    describeDetail: (profile) => describeCount(profile, 'videosListed', 'lidos'),
  }),
  buildColumn({
    metricKey: 'videosLast90Days',
    label: 'Vídeos em 90 dias',
    confidence: 'medium',
    best: 'max',
    rule: NO_VIDEO_LIST,
    describeDetail: (profile) => describeCount(profile, 'videosLast30Days', 'em 30'),
  }),
  buildColumn({ metricKey: 'medianViews', label: 'Mediana de visualizações', confidence: 'medium', best: 'max', rule: NO_VIDEO_LIST }),
  buildColumn({ metricKey: 'maxViews', label: 'Vídeo mais visto', confidence: 'medium', best: 'max', rule: NO_VIDEO_LIST }),
  buildColumn({
    metricKey: 'medianDurationSeconds',
    label: 'Duração típica',
    confidence: 'medium',
    best: null,
    rule: NO_VIDEO_LIST,
    format: formatDuration,
  }),
]

export const MENTION_COLUMNS: OverviewColumn[] = [
  buildColumn({ metricKey: 'mentionVideos', label: 'Vídeos que citam', confidence: 'medium', best: 'max', rule: NO_CLASSIFICATION }),
  buildColumn({ metricKey: 'mentionPortuguese', label: 'Em português', confidence: 'medium', best: 'max', rule: NO_CLASSIFICATION }),
  buildColumn({
    metricKey: 'mentionPositive',
    label: 'A favor',
    confidence: 'low',
    best: 'max',
    rule: NO_CLASSIFICATION,
    hasSeparator: true,
  }),
  buildColumn({ metricKey: 'mentionMixed', label: 'Divididos', confidence: 'low', best: null, rule: NO_CLASSIFICATION }),
  buildColumn({ metricKey: 'mentionNeutral', label: 'Neutros', confidence: 'low', best: null, rule: NO_CLASSIFICATION }),
  buildColumn({ metricKey: 'mentionNegative', label: 'Contra', confidence: 'low', best: null, rule: NO_CLASSIFICATION }),
  buildColumn({
    metricKey: 'mentionWithCriticism',
    label: 'Com alguma crítica',
    confidence: 'low',
    best: null,
    rule: NO_CLASSIFICATION,
    hasSeparator: true,
  }),
]
