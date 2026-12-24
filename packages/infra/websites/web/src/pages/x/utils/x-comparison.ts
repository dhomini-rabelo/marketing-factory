import { XOpening, XSignalKind, type XPost, type XSignal } from '@/api/models/x-competitor'
import { XIndicatorNote, type XIndicator, type XPostIndicator } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { normalizeXTopic } from '@/pages/x/utils/x-topics'

type XBestOpening = {
  opening: XOpening
  indicatorKey: string
  value: number
}

type XBestYearPostInput = {
  competitorName: string
  postIndicators: XPostIndicator[]
  posts: XPost[]
}

type XAccountPostsInput = {
  competitorNames: string[]
  indicators: XIndicator[]
}

const COMPLAINT_KINDS = [XSignalKind.COMPLAINT, XSignalKind.QUESTION]

export function findBestOpening(
  indicators: XIndicator[],
  competitorName: string,
): XBestOpening | null {
  const openings = Object.values(XOpening).flatMap((opening) => {
    const indicatorKey = buildXCompetitorKey(competitorName, `group/opening/${opening}/yield`)
    const indicator = indicators.find((item) => item.key === indicatorKey)

    if (!indicator || indicator.value === null || indicator.note === XIndicatorNote.FEW_POSTS) {
      return []
    }

    return [{ opening, indicatorKey, value: indicator.value }]
  })

  return openings.sort((first, second) => second.value - first.value)[0] ?? null
}

export function findMainComplaintTopic(signals: XSignal[]): string | null {
  const topics = new Map<string, { topic: string; count: number }>()

  for (const signal of signals.filter((item) => COMPLAINT_KINDS.includes(item.kind))) {
    const normalized = normalizeXTopic(signal.topic)
    const entry = topics.get(normalized) ?? { topic: signal.topic.trim(), count: 0 }
    topics.set(normalized, { ...entry, count: entry.count + 1 })
  }

  const ranked = [...topics.values()].sort(
    (first, second) =>
      second.count - first.count || first.topic.localeCompare(second.topic, 'pt-BR'),
  )

  return ranked[0]?.topic ?? null
}

export function findBestYearPostUrl({
  competitorName,
  postIndicators,
  posts,
}: XBestYearPostInput): string | null {
  const publishedAt = new Map(posts.map((post) => [post.url, post.publishedAt ?? '']))
  const ranked = postIndicators
    .filter((item) => item.competitor === competitorName && item.quarterRank !== null)
    .sort(
      (first, second) =>
        (second.interactions ?? -1) - (first.interactions ?? -1) ||
        (publishedAt.get(second.url) ?? '').localeCompare(publishedAt.get(first.url) ?? ''),
    )

  return ranked[0]?.url ?? null
}

export function listXAccountPosts({ competitorNames, indicators }: XAccountPostsInput) {
  return competitorNames.flatMap((name) => {
    const key = buildXCompetitorKey(name, 'medianInteractions')
    const median = indicators.find((item) => item.key === key)

    return median ? [{ name, posts: median.sample }] : []
  })
}
