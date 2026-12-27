import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describePeriod,
  describeUnmeasured,
} from '@/pages/channel/tiktok/utils/describe-readings'
import {
  formatCount,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import type { PostingRhythm } from '@/pages/channel/tiktok/utils/posting-rhythm'

export function listCountedPeriods({ last28Days, last84Days }: PostingRhythm): string[] {
  return [`28 dias: ${describePeriod(last28Days)}`, `84 dias: ${describePeriod(last84Days)}`]
}

export function describeSample({ profile, measured }: BrandReading): string {
  const readCount = measured?.reading.posts.length ?? 0

  if (readCount === 0) return 'nenhum vídeo'
  if (profile?.videoTotal === undefined) return formatCount(readCount, 'vídeo', 'vídeos')

  return `${formatNumber(readCount)} de ${formatCount(profile.videoTotal, 'vídeo', 'vídeos')}`
}

export function describeMissingPosts(brand: BrandReading): string {
  const unmeasured = describeUnmeasured(brand)
  const reason = unmeasured.includes(':') ? unmeasured : `${unmeasured}: não há dado de postagens`
  const searchedIn = brand.profile?.searchedIn ?? []
  const isNotFound = brand.profile?.confirmation === TiktokAccountConfirmation.NOT_FOUND

  if (!isNotFound || searchedIn.length === 0) return reason

  return `${reason}. Procurado em: ${joinNames(searchedIn)}`
}
