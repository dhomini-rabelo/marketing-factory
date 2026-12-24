import type { XCompetitor, XIndicators } from '@/api/models/x'
import type { XPost } from '@/api/models/x-competitor'
import { XIndicatorUnit } from '@/api/models/x-indicators'
import type { XPostIndicator } from '@/api/models/x-indicators'
import { formatXValue, X_LOAD_FAILED, X_NOT_CALCULATED, X_NOT_SHOWN } from './format-x-number'

export const X_VISIBLE_POSTS = 8
export const X_POSTS_PER_EXPANSION = 10

export const X_SETTLING_DAYS = 7
const DAYS_PER_MONTH = 30
const SECONDS_PER_MINUTE = 60

export function listXOpenedPosts(
  competitor: XCompetitor,
  indicators: XIndicators | undefined,
): XPost[] {
  const amounts = new Map(indicators?.posts.map((item) => [item.url, item.interactions]))
  const amountOf = (post: XPost) => amounts.get(post.url) ?? -1

  return competitor.posts
    .filter((post) => post.opened)
    .sort((first, second) => amountOf(second) - amountOf(first))
}

export const X_MULTIPLE_SUFFIX = ' sobre o normal de hoje'

export function describeXMultiple(
  post: XPost,
  indicators: XIndicators | undefined,
): string {
  if (!indicators) {
    return X_LOAD_FAILED
  }

  const indicator = indicators.posts.find((item) => item.url === post.url)

  if (indicator && indicator.multiple !== null) {
    return `${formatXValue(indicator.multiple, XIndicatorUnit.RATIO)}${X_MULTIPLE_SUFFIX}`
  }

  if (post.isRepost) {
    return 'repost, não se compara'
  }

  if (indicator && indicator.ageDays < X_SETTLING_DAYS) {
    return 'cedo para comparar'
  }

  return X_NOT_CALCULATED
}

export function formatXAge(ageDays: number): string {
  if (ageDays < 1) {
    return 'hoje'
  }

  if (ageDays < DAYS_PER_MONTH) {
    return ageDays === 1 ? 'há 1 dia' : `há ${ageDays} dias`
  }

  const months = Math.floor(ageDays / DAYS_PER_MONTH)
  return months === 1 ? 'há 1 mês' : `há ${months} meses`
}

export function formatXPosition(indicator: XPostIndicator): string | null {
  const { quarter, quarterRank } = indicator

  if (quarter === null || quarterRank === null) {
    return null
  }

  return `${quarterRank}º do trimestre ${quarter}`
}

export function formatXVideoDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE)
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return `${minutes}:${seconds}`
}

export function formatXFlag(value: boolean | null): string {
  if (value === null) {
    return X_NOT_SHOWN
  }

  return value ? 'sim' : 'não'
}
