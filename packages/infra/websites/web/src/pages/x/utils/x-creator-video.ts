import type { XCreatorVideo } from '@/api/models/x-round-document'
import { formatXCount, X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'

const METRIC_LABELS = {
  views: 'Visualizações',
  likes: 'Curtidas',
  replies: 'Respostas',
  reposts: 'Reposts',
  bookmarks: 'Salvos',
} as const

const SECONDS_PER_MINUTE = 60

export function formatXDuration(seconds: number | null): string {
  if (seconds === null) {
    return `duração: ${X_NOT_SHOWN}`
  }

  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${rest}`
}

export function describeXVideoMetrics(video: XCreatorVideo): string {
  const metrics = Object.entries(METRIC_LABELS) as [keyof typeof METRIC_LABELS, string][]

  return metrics
    .map(
      ([metric, label]) =>
        `${label}: ${formatXCount(video.metrics[metric], video.metricsApproximate)}`,
    )
    .join(' · ')
}
