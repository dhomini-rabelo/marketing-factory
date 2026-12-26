import type {
  Certainty,
  ResearchClaim,
  ResearchEvidence,
  ResearchFinding,
  ResearchOpening,
} from '@domain/competitor-analysis/enterprise/entities/research'

export type { Certainty }
export type ChapterId = 'summary' | 'competitors' | 'channel' | 'content' | 'creators' | 'opportunities'
export type SummaryEvidenceChapterId = Exclude<ChapterId, 'summary'> | 'topics'
export type StudyMarket = 'home' | 'abroad'
export type EvidenceMarket = StudyMarket | 'unstated'
export type StudyEvidence = ResearchEvidence<'home'>
export type Claim = ResearchClaim<'home'>
export type ChapterOpening = ResearchOpening<'home'>
export type StudyFinding = ResearchFinding<'home'>

export type SummaryChapter = {
  opening: ChapterOpening
  conclusions: {
    id: string
    text: string
    markets: StudyMarket[]
    certainty: Certainty
    evidences: (StudyEvidence & { chapterId: SummaryEvidenceChapterId })[]
  }[]
  reading: { notCollected: { item: string; reason: string }[] }
}

export type CompetitorsChapter = {
  opening: ChapterOpening
  ownChannelUse: StudyFinding[]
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
  themes?: {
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
  competitors: CompetitorsChapter
  channel: ChannelChapter
  content: ContentChapter
  creators: CreatorsChapter
  opportunities: OpportunitiesChapter
}
