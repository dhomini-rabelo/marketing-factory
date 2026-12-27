import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export type ReadWeeksTotal = { videos: string; weeks: string }

export function summarizeReadWeeks(weeklyCounts: (number | null)[]): ReadWeeksTotal | null {
  const readCounts = weeklyCounts.filter((count) => count !== null)

  if (readCounts.length === 0) return null

  const total = readCounts.reduce((sum, count) => sum + count, 0)

  return {
    videos: formatCount(total, 'vídeo', 'vídeos'),
    weeks: `em ${formatCount(readCounts.length, 'semana', 'semanas')}`,
  }
}
