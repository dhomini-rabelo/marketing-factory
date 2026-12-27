import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { describeMedian } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'

export function describeMostViewedFinding([mostViewed]: DatedPost[]): string {
  if (mostViewed === undefined) return 'sem dado'

  return `O mais visto tem ${describeViews(mostViewed.post.views)} visualizações.`
}

export function describeAboveNormalFinding({ reading, comparison }: MeasuredProfile): string {
  if (comparison.isTooFewToCompare) return 'poucos vídeos para comparar'

  const total = comparison.aboveNormalIds.length
  const opening =
    total === 0 ? 'Nenhum vídeo teve' : formatCount(total, 'vídeo teve', 'vídeos tiveram')
  const median = describeMedian(reading.posts.map((dated) => dated.post))
  const measured = formatCount(comparison.measuredTotal, 'vídeo', 'vídeos')

  return `${opening} 3 vezes a mediana ou mais. Mediana de ${median}, sobre ${measured}.`
}

export function describeWithoutViews(total: number): string {
  const videos = formatCount(total, 'vídeo', 'vídeos')
  const stayed = total === 1 ? 'ficou' : 'ficaram'

  return `${videos} sem visualização ${stayed} fora da mediana.`
}
