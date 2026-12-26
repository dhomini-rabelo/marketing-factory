export type Certainty = 'high' | 'medium' | 'low'

export type ResearchEvidence<Market extends string = string> = {
  kind: 'video' | 'comment' | 'page' | 'sample_count'
  text: string
  isLiteral: boolean
  language: 'pt' | 'en' | 'other'
  translation: string | null
  sourceName: string
  url: string | null
  method: string | null
  publishedAt: string | null
  readAt: string
  market: Market | 'unstated'
  isInterested: boolean
  warnings: ('search_only' | 'unverified_quote' | 'approximate_date' | 'market_from_language')[]
}

export type ResearchOpening<Market extends string = string> = {
  question: string
  answers: Record<Market, string>
  certainty: Certainty
  certaintyReason: string
  unknowns: { item: string; searchedIn: string }[]
}

export type ResearchFinding<Market extends string = string> = {
  id: string
  tag: string | null
  title: string
  reach: string | null
  market: Market | 'unstated'
  certainty: Certainty
  counterpoint: string | null
  evidences: ResearchEvidence<Market>[]
}

export type ResearchConclusion<Market extends string = string, ChapterId extends string = string> = {
  id: string
  text: string
  markets: Market[]
  certainty: Certainty
  evidences: (ResearchEvidence<Market> & { chapterId: ChapterId })[]
}

export type ResearchClaim<Market extends string = string> = { text: string; evidences: ResearchEvidence<Market>[] }

export type ResearchSpace<Market extends string = string> = {
  id: string
  title: string
  pain: string
  market: Market
  missing: 'promise' | 'content' | 'answer'
  proof: ResearchClaim<Market>
  counterproof: ResearchClaim<Market>
  certainty: Certainty
  certaintyReason: string
  searchedIn: string
  wouldConfirm: string
}

export type ResearchReading = {
  pagesOpened: number
  webSearches: number
  note?: string | null
  notCollected: { item: string; reason: string }[]
}
