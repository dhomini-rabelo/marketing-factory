import type { XPostIndicator } from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  XMINIMUM_BASE_POSTS,
  XMeasure,
  countXDays,
  measureXMedian,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  XCompetitorData,
  XCompetitorDocument,
  XMetrics,
  XPost,
  XPostSource,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const SETTLING_DAYS = 7
const STRONGEST_LIMIT = 12
const NEWEST_QUARTER = 4

export type XAnalyzedPost = {
  post: XPost
  indicator: XPostIndicator
}

export type XAccount = {
  name: string
  normalizedName: string
  data: XCompetitorDocument
  posts: XAnalyzedPost[]
  base: XAnalyzedPost[]
  medianInteractions: XMeasure
}

type XDraftPost = {
  post: XPost
  interactions: number | null
  quarter: number | null
  ageDays: number
}

export function analyzeXAccount(competitor: XCompetitorData, name: string): XAccount {
  const data = competitor.props.data
  const drafts = data.posts.map((post) => buildDraft(data, post))
  const baseDrafts = drafts.filter(isBaseDraft)
  const medianInteractions = measureXMedian(baseDrafts.map((draft) => draft.interactions))
  const reference =
    medianInteractions.sample >= XMINIMUM_BASE_POSTS ? medianInteractions.value : null
  const ranked = drafts.filter(isRankable).sort(compareByStrength)
  const strongest = new Set(ranked.slice(0, STRONGEST_LIMIT))
  const posts = drafts.map((draft) => ({
    post: draft.post,
    indicator: buildPostIndicator({ name, draft, reference, ranked, strongest }),
  }))

  return {
    name,
    normalizedName: competitor.props.normalizedName,
    data,
    posts,
    base: posts.filter((_, index) => isBaseDraft(drafts[index])),
    medianInteractions,
  }
}

export function countXInteractions({ likes, replies, reposts }: XMetrics): number | null {
  return likes === null || replies === null || reposts === null ? null : likes + replies + reposts
}

function buildDraft(data: XCompetitorDocument, post: XPost): XDraftPost {
  return {
    post,
    interactions: countXInteractions(post.metrics),
    quarter: findQuarter(data, post.publishedAt),
    ageDays: Math.max(0, countXDays(post.publishedAt, data.recent.end ?? data.collectedAt)),
  }
}

function findQuarter(data: XCompetitorDocument, publishedAt: string): number | null {
  if (publishedAt > data.period.end) {
    return NEWEST_QUARTER
  }

  if (publishedAt < data.period.start) {
    return null
  }

  const coverage = data.coverage.find(
    (item) => publishedAt >= item.start && publishedAt <= item.end,
  )

  return coverage?.quarter ?? null
}

function isBaseDraft(draft: XDraftPost): boolean {
  return (
    draft.post.source === XPostSource.RECENT &&
    !draft.post.isRepost &&
    draft.post.isReply !== true &&
    draft.ageDays >= SETTLING_DAYS
  )
}

function isRankable(draft: XDraftPost): boolean {
  return (
    !draft.post.isRepost &&
    draft.post.isReply !== true &&
    draft.quarter !== null &&
    draft.interactions !== null
  )
}

function compareByStrength(first: XDraftPost, second: XDraftPost): number {
  return (
    (second.interactions ?? 0) - (first.interactions ?? 0) ||
    second.post.publishedAt.localeCompare(first.post.publishedAt) ||
    compareByStatusNumber(first.post.url, second.post.url)
  )
}

function compareByStatusNumber(firstUrl: string, secondUrl: string): number {
  const first = readStatusNumber(firstUrl)
  const second = readStatusNumber(secondUrl)

  return first.length - second.length || first.localeCompare(second)
}

function readStatusNumber(url: string): string {
  return getXPostNumber(url) ?? ''
}

function buildPostIndicator(input: {
  name: string
  draft: XDraftPost
  reference: number | null
  ranked: XDraftPost[]
  strongest: Set<XDraftPost>
}): XPostIndicator {
  const { post, interactions, quarter, ageDays } = input.draft
  const { views } = post.metrics
  const isComparable = !post.isRepost && ageDays >= SETTLING_DAYS && interactions !== null
  const quarterPosition = input.ranked
    .filter((draft) => draft.quarter === quarter)
    .indexOf(input.draft)

  return {
    competitor: input.name,
    url: post.url,
    interactions,
    multiple: isComparable && input.reference ? interactions / input.reference : null,
    quarter,
    quarterRank: quarterPosition === -1 ? null : quarterPosition + 1,
    ageDays,
    interactionsPerThousandViews:
      interactions === null || !views ? null : (interactions * 1000) / views,
    amongStrongest: input.strongest.has(input.draft),
  }
}
