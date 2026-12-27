import type { XCompetitor, XIndicators } from '@/api/models/x'
import { type XEvent, XEventKind } from '@/api/models/x-competitor'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const MONTHS_PER_YEAR = 12
const MONTH_LENGTH = 'AAAA-MM'.length

export const X_EVENT_KIND_LABELS: Record<XEventKind, string> = {
  [XEventKind.LAUNCH]: 'Lançamento',
  [XEventKind.INCIDENT]: 'Problema',
  [XEventKind.CAMPAIGN]: 'Campanha',
  [XEventKind.OTHER]: 'Outro',
}

export type XMoment = {
  competitor: XCompetitor
  event: XEvent
}

export function listXMoments(competitors: XCompetitor[]): XMoment[] {
  return competitors
    .flatMap((competitor) => competitor.events.map((event) => ({ competitor, event })))
    .sort((first, second) => first.event.date.localeCompare(second.event.date))
}

export function findXMomentEvidence({ competitor, event }: XMoment) {
  const urls = new Set(event.evidenceUrls)
  const posts = competitor.posts.filter((post) => urls.has(post.url))
  const representativePosts = competitor.representatives.flatMap((representative) =>
    representative.posts
      .filter((post) => urls.has(post.url))
      .map((post) => ({ representative, post })),
  )
  const mentions = competitor.mentions.filter((mention) => mention.eventId === event.id)
  const foundUrls = new Set([
    ...posts.map((post) => post.url),
    ...representativePosts.map(({ post }) => post.url),
    ...mentions.map((mention) => mention.url),
  ])
  const otherUrls = [...urls].filter((url) => !foundUrls.has(url))

  return { posts, representativePosts, mentions, otherUrls }
}

function toMonthNumber(isoDate: string): number {
  const [year, month] = isoDate.split('-').map(Number)
  return year * MONTHS_PER_YEAR + month - 1
}

function toMonth(monthNumber: number): string {
  const year = Math.floor(monthNumber / MONTHS_PER_YEAR)
  const month = String((monthNumber % MONTHS_PER_YEAR) + 1).padStart(2, '0')
  return `${year}-${month}`
}

export function formatXMonth(month: string): string {
  return month.split('-').reverse().join('/')
}

export type XMentionMonth = {
  month: string
  key: string
  value: number | null
  hasIndicator: boolean
}

export function listXMentionMonths(
  competitor: XCompetitor,
  indicators: XIndicators,
): XMentionMonth[] {
  const prefix = buildXCompetitorKey(competitor.name, 'mentions/month/')
  const values = new Map(
    indicators.indicators
      .filter((indicator) => indicator.key.startsWith(prefix))
      .map((indicator) => [indicator.key.slice(prefix.length), indicator.value]),
  )
  const bounds = [competitor.period.start, competitor.period.end, ...values.keys()].map((date) =>
    toMonthNumber(date.slice(0, MONTH_LENGTH)),
  )
  const first = Math.min(...bounds)
  const length = Math.max(...bounds) - first + 1

  return Array.from({ length }, (_, index) => {
    const month = toMonth(first + index)
    const hasIndicator = values.has(month)

    return {
      month,
      key: `${prefix}${month}`,
      value: hasIndicator ? (values.get(month) ?? null) : 0,
      hasIndicator,
    }
  })
}
