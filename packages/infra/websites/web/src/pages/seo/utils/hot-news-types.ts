export type HotNewsItem = {
  publishedAt: string
  title: string
  source: string
  url: string
  summary: string
  whyItMatters: string
  hook: string
  isVerified: boolean
}

export type DiscardedNews = {
  reason: string
  count: number
}

export type HotNewsResearch = {
  researchedAt: string
  windowStart: string
  windowEnd: string
  researchedBy: string
  niche: string
  items: HotNewsItem[]
  discarded: DiscardedNews[]
  missing: string[]
}

export type HotNewsParseResult =
  | { kind: 'parsed'; research: HotNewsResearch }
  | { kind: 'unformatted'; text: string }
