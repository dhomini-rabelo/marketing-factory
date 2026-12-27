import type { TimelineRow } from '@/pages/channel/tiktok/components/chapters/competitors/utils/timeline-rows'
import { formatCount, joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { findWeekSpan } from '@/pages/channel/tiktok/utils/weekly-timeline'

function countPartialWeekPosts({ brand, weeklyCounts }: TimelineRow): number {
  const reading = brand.measured?.reading
  const firstReadWeek = weeklyCounts?.findIndex((count) => count !== null) ?? -1

  if (reading === undefined || firstReadWeek <= 0) return 0

  const { firstDay } = findWeekSpan(reading.readDay, firstReadWeek)

  return reading.countedPosts.filter((dated) => dated.day < firstDay).length
}

export function describePartialWeeks(rows: TimelineRow[]): string | null {
  const leftOut = rows
    .map((row) => ({ brand: row.brand.brand, total: countPartialWeekPosts(row) }))
    .filter(({ total }) => total > 0)

  if (leftOut.length === 0) return null

  const videos = joinNames(
    leftOut.map(({ brand, total }) => `${formatCount(total, 'vídeo', 'vídeos')} de ${brand}`),
  )

  return `Semana carregada só em parte não entra na soma. Fora dela: ${videos}.`
}
