import type { Certainty, ResearchConclusion, ResearchEvidence, ResearchFinding, ResearchOpening } from '@/api/models/research'
export type ChapterId = 'summary' | 'market' | 'customers' | 'competitors' | 'channel' | 'content' | 'creators' | 'opportunities'
export type StudyMarket = 'brazil' | 'abroad'
export type EvidenceMarket = StudyMarket | 'unstated'
export type { Certainty }

export type StudyEvidence = ResearchEvidence<StudyMarket>

export type Claim = { text: string; evidences: StudyEvidence[] }

export type ChapterOpening = ResearchOpening<StudyMarket>


export type Finding = ResearchFinding<StudyMarket>

export type SummaryChapter = {
  opening: ChapterOpening
  conclusions: ResearchConclusion<StudyMarket, ChapterId>[]
  reading: { pagesOpened: number; webSearches: number; notCollected: { item: string; reason: string }[] }
}

export type MarketChapter = {
  opening: ChapterOpening
  usage: Finding[]
  sizes: { id: string; scope: string; baseYear: string; value: string; projection: string | null; growth: string | null; evidence: StudyEvidence }[]
  alternatives: { id: string; name: string; feature: string; plan: string; portuguese: string; limit: string; evidences: StudyEvidence[] }[]
  rules: { id: string; subject: 'recording' | 'creator_advertising'; point: string; origin: 'law' | 'court' | 'official_guide' | 'third_party'; market: EvidenceMarket; evidence: StudyEvidence }[]
}

export type CustomersChapter = {
  opening: ChapterOpening
  situations: Finding[]
  goals: Finding[]
  barriers: Finding[]
  praises: Finding[]
  stages: Finding[]
  questions: Finding[]
  vocabulary: { id: string; expression: string; market: StudyMarket; usedBy: 'customer' | 'brand' | 'press'; reveals: string; reach: string | null; evidence: StudyEvidence }[]
}

export type CompetitorsChapter = {
  opening: ChapterOpening
  profiles: {
    brand: string
    promise: Claim; audience: Claim; highlights: Claim; proof: Claim
    callToAction: Claim; changes: Claim; difference: Claim; pricing: Claim
  }[]
  promises: { id: string; promise: string; reach: 'all' | 'several' | 'one' | 'none'; brands: string[]; evidences: StudyEvidence[] }[]
  brazil: { brand: string; site: Claim; priceInReais: Claim; transcription: Claim; brazilianCustomer: Claim }[]
  criticisms: (Finding & { brands: string[] })[]
  ownChannelUse: Finding[]
  otherBrands: { id: string; name: string; role: string; evidences: StudyEvidence[] }[]
}

export type ChannelChapter = {
  opening: ChapterOpening
  influence: Finding[]
  measures: { id: string; topic: string; finding: string; sample: string | null; measuredBy: string; doesNotProve: string; evidence: StudyEvidence }[]
  searchOccupation: Finding[]
  cases: { id: string; company: string; measured: string; forBusinesses: 'yes' | 'no' | 'unstated'; toldBy: string; evidence: StudyEvidence }[]
}

export type ContentChapter = {
  opening: ChapterOpening
  construction: Finding[]
  themes: { id: string; theme: string; direction: 'growing' | 'falling' | 'saturated' | 'unclear'; market: EvidenceMarket; reading: string; certainty: Certainty; evidences: StudyEvidence[] }[]
  formats: Finding[]
}

export type CreatorsChapter = {
  opening: ChapterOpening
  types: Finding[]
  earnings: Finding[]
  payments: { id: string; payer: string; network: string; value: string; rule: string; market: EvidenceMarket; evidence: StudyEvidence }[]
}

export type OpportunitiesChapter = {
  opening: ChapterOpening
  crossReading: {
    id: string; pain: string; market: StudyMarket
    customers: Claim; promisedBy: Claim; criticized: Claim; content: Claim
    suggests: string
    doesNotProve: string
  }[]
  spaces: {
    id: string; title: string; pain: string; market: StudyMarket
    missing: 'promise' | 'content' | 'answer'
    proof: Claim
    counterproof: Claim
    certainty: Certainty; certaintyReason: string
    searchedIn: string; wouldConfirm: string
  }[]
}

export type YoutubeResearchChapters = {
  summary: SummaryChapter; market: MarketChapter; customers: CustomersChapter; competitors: CompetitorsChapter
  channel: ChannelChapter; content: ContentChapter; creators: CreatorsChapter; opportunities: OpportunitiesChapter
}
