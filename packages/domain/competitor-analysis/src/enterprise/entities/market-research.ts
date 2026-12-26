import { Entity, ID } from '@domain/base'
import type {
  Certainty,
  ResearchClaim,
  ResearchEvidence,
  ResearchFinding,
  ResearchOpening,
} from '@domain/competitor-analysis/enterprise/entities/research'

export const MARKET_CHAPTER_IDS = ['summary', 'market', 'customers', 'competitors'] as const

export type MarketChapterId = (typeof MARKET_CHAPTER_IDS)[number]
export type MarketEvidenceChapterId = Exclude<MarketChapterId, 'summary'>
export type HomeMarket = { name: string; language: string; currency: string }
export type MarketSide = 'home' | 'abroad'
export type MarketEvidence = ResearchEvidence<'home'>
export type MarketClaim = ResearchClaim<'home'>
export type MarketOpening = ResearchOpening<'home'>
export type MarketFinding = ResearchFinding<'home'>

export type MarketSummaryChapter = {
  opening: MarketOpening
  conclusions: {
    id: string
    text: string
    markets: MarketSide[]
    certainty: Certainty
    evidences: (MarketEvidence & { chapterId: MarketEvidenceChapterId })[]
  }[]
  crossReading: {
    id: string
    pain: string
    market: MarketSide
    customers: MarketClaim
    promisedBy: MarketClaim
    criticized: MarketClaim
    suggests: string
    doesNotProve: string
  }[]
  spaces: {
    id: string
    title: string
    pain: string
    market: MarketSide
    missing: 'promise' | 'content' | 'answer'
    proof: MarketClaim
    counterproof: MarketClaim
    certainty: Certainty
    certaintyReason: string
    searchedIn: string
    wouldConfirm: string
  }[]
  reading: {
    pagesOpened: number
    webSearches: number
    note: string | null
    notCollected: { item: string; reason: string }[]
  }
}

export type MarketOverviewChapter = {
  opening: MarketOpening
  usage: MarketFinding[]
  sizes: {
    id: string
    scope: string
    baseYear: string
    value: string
    projection: string | null
    growth: string | null
    evidence: MarketEvidence
  }[]
  alternatives: {
    id: string
    name: string
    feature: string
    plan: string
    localLanguage: string
    limit: string
    evidences: MarketEvidence[]
  }[]
  rules: {
    id: string
    subject: 'product_use' | 'advertising'
    point: string
    origin: 'law' | 'court' | 'official_guide' | 'third_party'
    market: MarketSide | 'unstated'
    evidence: MarketEvidence
  }[]
}

export type MarketCustomersChapter = {
  opening: MarketOpening
  situations: MarketFinding[]
  goals: MarketFinding[]
  barriers: MarketFinding[]
  praises: MarketFinding[]
  stages: MarketFinding[]
  questions: MarketFinding[]
  vocabulary: {
    id: string
    expression: string
    market: MarketSide
    usedBy: 'customer' | 'brand' | 'press'
    reveals: string
    reach: string | null
    evidence: MarketEvidence
  }[]
}

export type MarketCompetitorsChapter = {
  opening: MarketOpening
  profiles: {
    brand: string
    promise: MarketClaim
    audience: MarketClaim
    highlights: MarketClaim
    proof: MarketClaim
    callToAction: MarketClaim
    changes: MarketClaim
    difference: MarketClaim
    pricing: MarketClaim
  }[]
  promises: {
    id: string
    promise: string
    reach: 'all' | 'several' | 'one' | 'none'
    brands: string[]
    evidences: MarketEvidence[]
  }[]
  homePresence: {
    brand: string
    site: MarketClaim
    localPrice: MarketClaim
    localLanguage: MarketClaim
    localCustomer: MarketClaim
  }[]
  criticisms: (MarketFinding & { brands: string[] })[]
  otherBrands: { id: string; name: string; role: string; evidences: MarketEvidence[] }[]
}

export type MarketResearchChapters = {
  summary: MarketSummaryChapter
  market: MarketOverviewChapter
  customers: MarketCustomersChapter
  competitors: MarketCompetitorsChapter
}

export interface MarketResearchChapterProps {
  projectId: ID
  chapterId: MarketChapterId
  researchedAt: string
  savedAt: Date
  homeMarket: HomeMarket
  data: MarketResearchChapters[MarketChapterId]
}

export class MarketResearchChapter extends Entity<MarketResearchChapterProps> {
  static create(props: MarketResearchChapterProps) {
    return new MarketResearchChapter(props)
  }

  static reference(id: ID, props: MarketResearchChapterProps) {
    return new MarketResearchChapter(props, id)
  }
}
