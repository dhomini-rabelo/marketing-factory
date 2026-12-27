import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import type { BrandReading, MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describePeriod,
  describeStillness,
  describeUnmeasured,
  describeUnreadWindow,
} from '@/pages/channel/tiktok/utils/describe-readings'
import {
  formatCount,
  formatDay,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import type { PostingRhythm } from '@/pages/channel/tiktok/utils/posting-rhythm'
import { compareViews } from '@/pages/channel/tiktok/utils/view-comparison'

export function describeLastPost({ reading, rhythm }: MeasuredProfile): string {
  if (rhythm.lastPost !== null) return formatDay(rhythm.lastPost.day)
  if (reading.hasNoVideos) return 'nenhum vídeo no perfil'

  return describeUnreadWindow(reading)
}

export function describeShortWindow({ reading, rhythm }: MeasuredProfile): string {
  const { count } = rhythm.last28Days

  return count === null ? describeUnreadWindow(reading) : formatNumber(count)
}

export function describeLongWindow({ reading, rhythm }: MeasuredProfile): string {
  const { count } = rhythm.last84Days

  if (count === null) return describeUnreadWindow(reading)

  return count === 0 ? describeStillness(rhythm) : formatNumber(count)
}

export function describeMedianBase({ reading }: MeasuredProfile): string | null {
  const { measuredTotal } = compareViews(reading.posts.map((dated) => dated.post))
  const isPartOfSample = measuredTotal > 0 && measuredTotal < reading.posts.length

  return isPartOfSample ? `sobre ${formatCount(measuredTotal, 'vídeo', 'vídeos')}` : null
}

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
