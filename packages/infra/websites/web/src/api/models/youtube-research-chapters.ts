import type { Certainty, ResearchConclusion, ResearchEvidence, ResearchFinding, ResearchOpening, ResearchSpace } from '@/api/models/research'
export type ChapterId = 'summary' | 'topics' | 'competitors' | 'channel' | 'content' | 'creators' | 'opportunities'
export type StudyMarket = 'home' | 'abroad'
export type EvidenceMarket = StudyMarket | 'unstated'
export type { Certainty }

export type StudyEvidence = ResearchEvidence<StudyMarket>

export type Claim = { text: string; evidences: StudyEvidence[] }

export type ChapterOpening = ResearchOpening<StudyMarket>

export type Finding = ResearchFinding<StudyMarket>

export type SummaryChapter = {
  opening: ChapterOpening
  conclusions: ResearchConclusion<StudyMarket, Exclude<ChapterId, 'summary'>>[]
  reading: { notCollected: { item: string; reason: string }[] }
}

export type CompetitorsChapter = {
  opening: ChapterOpening
  ownChannelUse: Finding[]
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
  themes?: { id: string; theme: string; direction: 'growing' | 'falling' | 'saturated' | 'unclear'; market: EvidenceMarket; reading: string; certainty: Certainty; evidences: StudyEvidence[] }[]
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
    content: Claim
    suggests: string
    doesNotProve: string
  }[]
  spaces: ResearchSpace<StudyMarket>[]
}

export type YoutubeResearchChapters = {
  summary: SummaryChapter; competitors: CompetitorsChapter; channel: ChannelChapter
  content: ContentChapter; creators: CreatorsChapter; opportunities: OpportunitiesChapter
}
