import { TiktokAccountConfirmation, type TiktokPost } from '@/api/models/tiktok-round-data'
import type { BrandReading, MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  formatCount,
  formatDay,
  formatDayMonth,
  formatNumber,
} from '@/pages/channel/tiktok/utils/number-format'
import { readViews } from '@/pages/channel/tiktok/utils/post-views'
import type { PostingRhythm, PostWindow } from '@/pages/channel/tiktok/utils/posting-rhythm'
import type { ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'
import { compareViews } from '@/pages/channel/tiktok/utils/view-comparison'

export const UNCONFIRMED_ACCOUNT = 'conta não confirmada'

export function describeUnmeasured({ profile }: Pick<BrandReading, 'profile'>): string {
  return profile?.confirmation === TiktokAccountConfirmation.NOT_FOUND
    ? 'conta não encontrada'
    : 'não coletado: perfil não salvo'
}

export function describeUnreadWindow(reading: ProfileReading): string {
  if (reading.posts.length === 0) return 'nenhum vídeo lido'

  const oldestUnpinned = reading.countedPosts.filter((dated) => !dated.post.pinned).at(-1)

  if (oldestUnpinned === undefined) return 'só vídeos fixados lidos'

  return `lido desde ${formatDayMonth(oldestUnpinned.day)}`
}

function describeLastPostDay(day: number, readDay: number): string {
  const readYear = formatDay(readDay).slice(-'AAAA'.length)

  return formatDay(day).endsWith(readYear) ? formatDayMonth(day) : formatDay(day)
}

export function describeStoppedFor(daysWithoutPost: number): string {
  return `parada há ${formatCount(daysWithoutPost, 'dia', 'dias')}`
}

export function describeStillness(rhythm: PostingRhythm): string {
  const stillness = '0 posts em 84 dias'

  if (rhythm.lastPost === null || rhythm.daysWithoutPost === null) return stillness

  const readDay = rhythm.last84Days.lastDay + 1
  const lastDay = describeLastPostDay(rhythm.lastPost.day, readDay)
  const stoppedFor = describeStoppedFor(rhythm.daysWithoutPost)

  return `${stillness}, último em ${lastDay}, ${stoppedFor}`
}

export function describePeriod(window: PostWindow): string {
  return `de ${formatDay(window.firstDay)} a ${formatDay(window.lastDay)}`
}

export function describeMedian(posts: TiktokPost[]): string {
  const { median } = compareViews(posts)

  if (median === null) return 'sem dado'

  const isRounded = posts.some((post) => readViews(post.views)?.isRounded)

  return isRounded ? `cerca de ${formatNumber(median)}` : formatNumber(median)
}

export function describeLastPost({ reading, rhythm }: MeasuredProfile): string {
  if (rhythm.lastPost !== null) return formatDay(rhythm.lastPost.day)
  if (reading.hasNoVideos) return 'nenhum vídeo no perfil'

  return describeUnreadWindow(reading)
}

export function describeStandstill({ rhythm }: MeasuredProfile): string | null {
  const isStopped = rhythm.last84Days.count === 0

  if (!isStopped || rhythm.daysWithoutPost === null) return null

  return describeStoppedFor(rhythm.daysWithoutPost)
}

export function describeMedianBase({ reading }: MeasuredProfile): string | null {
  const { measuredTotal } = compareViews(reading.posts.map((dated) => dated.post))
  const isPartOfSample = measuredTotal > 0 && measuredTotal < reading.posts.length

  return isPartOfSample ? `sobre ${formatCount(measuredTotal, 'vídeo', 'vídeos')}` : null
}
