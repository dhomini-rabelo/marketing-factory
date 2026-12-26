export type Certainty = 'high' | 'medium' | 'low'

export type ResearchEvidence<Home extends string> = {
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
  market: Home | 'abroad' | 'unstated'
  isInterested: boolean
  warnings: ('search_only' | 'unverified_quote' | 'approximate_date' | 'market_from_language')[]
}

export type ResearchClaim<Home extends string> = { text: string; evidences: ResearchEvidence<Home>[] }

export type ResearchOpening<Home extends string> = {
  question: string
  answers: Record<Home | 'abroad', string>
  certainty: Certainty
  certaintyReason: string
  unknowns: { item: string; searchedIn: string }[]
}

export type ResearchFinding<Home extends string> = {
  id: string
  tag: string | null
  title: string
  reach: string | null
  market: Home | 'abroad' | 'unstated'
  certainty: Certainty
  counterpoint: string | null
  evidences: ResearchEvidence<Home>[]
}
