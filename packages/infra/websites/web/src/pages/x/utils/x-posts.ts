import type { XCompetitor, XIndicators } from '@/api/models/x'
import type { XCoverage, XPost } from '@/api/models/x-competitor'
import { XIndicatorUnit } from '@/api/models/x-indicators'
import type { XPostIndicator } from '@/api/models/x-indicators'
import { formatXValue, X_LOAD_FAILED, X_NOT_CALCULATED, X_NOT_SHOWN } from './format-x-number'
import { buildXCompetitorKey } from './x-competitor-keys'

export const X_VISIBLE_POSTS = 8
export const X_POSTS_PER_EXPANSION = 10
export const X_COMPACT_VISIBLE_POSTS = 3

export const X_SETTLING_DAYS = 7
const X_MINIMUM_BASE_POSTS = 3
const DAYS_PER_MONTH = 30
const SECONDS_PER_MINUTE = 60
const MONTH_NAMES = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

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

export function explainXMissingNormal(
  competitor: XCompetitor,
  indicators: XIndicators | undefined,
): string | null {
  const key = buildXCompetitorKey(competitor.name, 'medianInteractions')
  const median = indicators?.indicators.find((item) => item.key === key)
  const isAnyUncompared = competitor.posts.some(
    (post) => describeXMultiple(post, indicators) === X_NOT_CALCULATED,
  )

  if (!median || median.sample >= X_MINIMUM_BASE_POSTS || !isAnyUncompared) {
    return null
  }

  const found = median.sample === 0 ? 'não leu nenhum' : `leu ${median.sample}`

  return `Sem comparação com o normal da conta: são precisos ${X_MINIMUM_BASE_POSTS} posts recentes para calcular, e a coleta ${found}.`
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

export function formatXPosition(indicator: XPostIndicator, coverage?: XCoverage): string | null {
  const { quarter, quarterRank } = indicator

  if (quarter === null || quarterRank === null) {
    return null
  }

  const post = quarterRank === 1 ? 'Post' : `${quarterRank}º post`
  const period = coverage
    ? formatXMonthSpan(coverage.start, coverage.end)
    : `no trimestre ${quarter}`

  return `${post} com mais interação ${period}`
}

function formatXMonthSpan(start: string, end: string): string {
  const [startYear, startMonth] = start.split('-')
  const [endYear, endMonth] = end.split('-')
  const first = MONTH_NAMES[Number(startMonth) - 1]
  const last = MONTH_NAMES[Number(endMonth) - 1]
  const firstYear = startYear === endYear ? '' : ` de ${startYear}`

  return `de ${first}${firstYear} a ${last} de ${endYear}`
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
