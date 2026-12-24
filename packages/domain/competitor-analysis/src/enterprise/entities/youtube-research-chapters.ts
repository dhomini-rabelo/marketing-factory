import type { YoutubeLanguage } from '@domain/competitor-analysis/enterprise/entities/youtube-research'

export type ChapterId =
  | 'summary' | 'market' | 'customers' | 'competitors'
  | 'channel' | 'content' | 'creators' | 'opportunities'
export type StudyMarket = 'brazil' | 'abroad'
export type EvidenceMarket = StudyMarket | 'unstated'
export type Certainty = 'high' | 'medium' | 'low'

export type StudyEvidence = {
  kind: 'video' | 'comment' | 'page' | 'sample_count'
  text: string
  isLiteral: boolean
  language: YoutubeLanguage
  translation: string | null
  sourceName: string
  url: string | null
  method: string | null
  publishedAt: string | null
  readAt: string
  market: EvidenceMarket
  isInterested: boolean
  warnings: ('search_only' | 'unverified_quote' | 'approximate_date' | 'market_from_language')[]
}

export type Claim = { text: string; evidences: StudyEvidence[] }

export type ChapterOpening = {
  question: string
  answers: Record<StudyMarket, string>
  certainty: Certainty
  certaintyReason: string
  unknowns: { item: string; searchedIn: string }[]
}

export type StudyFinding = {
  id: string
  tag: string | null
  title: string
  reach: string | null
  market: EvidenceMarket
  certainty: Certainty
  counterpoint: string | null
  evidences: StudyEvidence[]
}

export type SummaryChapter = {
  opening: ChapterOpening
  conclusions: {
    id: string
    text: string
    markets: StudyMarket[]
    certainty: Certainty
    evidences: (StudyEvidence & { chapterId: ChapterId })[]
  }[]
  reading: { pagesOpened: number; webSearches: number; notCollected: { item: string; reason: string }[] }
}

export type MarketChapter = {
  opening: ChapterOpening
  usage: StudyFinding[]
  sizes: {
    id: string
    scope: string
    baseYear: string
    value: string
    projection: string | null
    growth: string | null
    evidence: StudyEvidence
  }[]
  alternatives: {
    id: string
    name: string
    feature: string
    plan: string
    portuguese: string
    limit: string
    evidences: StudyEvidence[]
  }[]
  rules: {
    id: string
    subject: 'recording' | 'creator_advertising'
    point: string
    origin: 'law' | 'court' | 'official_guide' | 'third_party'
    market: EvidenceMarket
    evidence: StudyEvidence
  }[]
}

export type CustomersChapter = {
  opening: ChapterOpening
  situations: StudyFinding[]
  goals: StudyFinding[]
  barriers: StudyFinding[]
  praises: StudyFinding[]
  stages: StudyFinding[]
  questions: StudyFinding[]
  vocabulary: {
    id: string
    expression: string
    market: StudyMarket
    usedBy: 'customer' | 'brand' | 'press'
    reveals: string
    reach: string | null
    evidence: StudyEvidence
  }[]
}

export type CompetitorsChapter = {
  opening: ChapterOpening
  profiles: {
    brand: string
    promise: Claim
    audience: Claim
    highlights: Claim
    proof: Claim
    callToAction: Claim
    changes: Claim
    difference: Claim
    pricing: Claim
  }[]
  promises: {
    id: string
    promise: string
    reach: 'all' | 'several' | 'one' | 'none'
    brands: string[]
    evidences: StudyEvidence[]
  }[]
  brazil: { brand: string; site: Claim; priceInReais: Claim; transcription: Claim; brazilianCustomer: Claim }[]
  criticisms: (StudyFinding & { brands: string[] })[]
  ownChannelUse: StudyFinding[]
  otherBrands: { id: string; name: string; role: string; evidences: StudyEvidence[] }[]
}

export type ChannelChapter = {
  opening: ChapterOpening
  influence: StudyFinding[]
  measures: {
    id: string
    topic: string
    finding: string
    sample: string | null
    measuredBy: string
    doesNotProve: string
    evidence: StudyEvidence
  }[]
  searchOccupation: StudyFinding[]
  cases: {
    id: string
    company: string
    measured: string
    forBusinesses: 'yes' | 'no' | 'unstated'
    toldBy: string
    evidence: StudyEvidence
  }[]
}

export type ContentChapter = {
  opening: ChapterOpening
  construction: StudyFinding[]
  themes: {
    id: string
    theme: string
    direction: 'growing' | 'falling' | 'saturated' | 'unclear'
    market: EvidenceMarket
    reading: string
    certainty: Certainty
    evidences: StudyEvidence[]
  }[]
  formats: StudyFinding[]
}

export type CreatorsChapter = {
  opening: ChapterOpening
  types: StudyFinding[]
  earnings: StudyFinding[]
  payments: {
    id: string
    payer: string
    network: string
    value: string
    rule: string
    market: EvidenceMarket
    evidence: StudyEvidence
  }[]
}

export type OpportunitiesChapter = {
  opening: ChapterOpening
  crossReading: {
    id: string
    pain: string
    market: StudyMarket
    customers: Claim
    promisedBy: Claim
    criticized: Claim
    content: Claim
    suggests: string
    doesNotProve: string
  }[]
  spaces: {
    id: string
    title: string
    pain: string
    market: StudyMarket
    missing: 'promise' | 'content' | 'answer'
    proof: Claim
    counterproof: Claim
    certainty: Certainty
    certaintyReason: string
    searchedIn: string
    wouldConfirm: string
  }[]
}

export type YoutubeResearchChapters = {
  summary: SummaryChapter
  market: MarketChapter
  customers: CustomersChapter
  competitors: CompetitorsChapter
  channel: ChannelChapter
  content: ContentChapter
  creators: CreatorsChapter
  opportunities: OpportunitiesChapter
}
