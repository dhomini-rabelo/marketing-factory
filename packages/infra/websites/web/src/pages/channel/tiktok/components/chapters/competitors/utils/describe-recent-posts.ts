import { nameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import { formatCount, formatNumber } from '@/pages/channel/tiktok/utils/number-format'

type RecentCount = { brand: string; count: number }

const OPENING = 'Nas últimas 12 semanas'

function listRecentCounts(brands: BrandReading[]): RecentCount[] {
  return brands.flatMap((reading) => {
    const count = reading.measured?.rhythm.last84Days.count ?? null

    return count === null ? [] : [{ brand: nameBrand(reading), count }]
  })
}

function describeSilence(counts: RecentCount[]): string {
  return counts.length === 1
    ? `${OPENING} a ${counts[0].brand} não postou.`
    : `${OPENING}, nenhuma das ${counts.length} contas lidas no período postou.`
}

function describeOthers(others: RecentCount[]): string {
  const total = formatNumber(others.reduce((sum, other) => sum + other.count, 0))

  if (others.length === 0) return ''

  if (others.length === 1) return ` A outra conta lida no período soma ${total}.`

  return ` As outras ${others.length} contas lidas no período somam ${total}.`
}

export function describeRecentPosts(brands: BrandReading[]): string | null {
  const counts = listRecentCounts(brands).sort((left, right) => right.count - left.count)

  if (counts.length === 0) return null

  const [leader, ...others] = counts

  if (leader.count === 0) return describeSilence(counts)

  const posted = formatCount(leader.count, 'vídeo', 'vídeos')

  return `${OPENING} a ${leader.brand} postou ${posted}.${describeOthers(others)}`
}
