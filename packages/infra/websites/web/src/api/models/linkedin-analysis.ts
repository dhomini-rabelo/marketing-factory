export type AnalysisCertainty = 'alta' | 'média' | 'baixa'

export type AnalysisFindingKind = 'fact' | 'inference' | 'unknown'

export type AnalysisEvidence = {
  statement: string
  ref?: string
  url?: string
  competitor?: string
}

export type AnalysisBlock =
  | { type: 'finding'; kind: AnalysisFindingKind; text: string; evidences?: AnalysisEvidence[] }
  | { type: 'table'; caption?: string; columns: string[]; rows: string[][] }
  | { type: 'note'; text: string }

export type AnalysisUnknown = {
  item: string
  searchedIn: string
}

export type AnalysisOpening = {
  question: string
  answer: string
  certainty: AnalysisCertainty
  certaintyReason: string
  unknowns: AnalysisUnknown[]
}

export type AnalysisConclusion = {
  text: string
  kind: AnalysisFindingKind
  certainty: AnalysisCertainty
  evidences: AnalysisEvidence[]
}

export type AnalysisBase = {
  files: { name: string; use: string }[]
  samples: { competitor: string; rows: { label: string; value: string }[] }[]
}

export type AnalysisReportSection = {
  id: string
  title: string
  blocks: AnalysisBlock[]
}

export type AnalysisCompetitorReport = {
  competitor: string
  sections: AnalysisReportSection[]
}

export type AnalysisCrossCompetitor = {
  status: 'not_possible' | 'done'
  blocks: AnalysisBlock[]
}

export type AnalysisRecommendationItem = {
  title: string
  kind: 'hypothesis' | 'gap'
  text: string
  evidence: string
  test?: string
}

export type AnalysisRecommendation = {
  intro: string
  items: AnalysisRecommendationItem[]
}

export type AnalysisConfidenceRow = {
  claim: string
  sample: string
  level: string
  reason: string
}

export type AnalysisConfidence = {
  rows: AnalysisConfidenceRow[]
  nullFields: string | null
  divergences: string[]
}

export type AnalysisMissingItem = {
  title: string
  text: string
  answers: string
}

export type LinkedinAnalysisHttp = {
  schema: string
  analyzedAt: string
  collectedAt: string
  collectionFolder: string
  competitors: string[]
  missingCompetitors: string[]
  opening: AnalysisOpening
  conclusions: AnalysisConclusion[]
  base: AnalysisBase
  competitorReports: AnalysisCompetitorReport[]
  crossCompetitor: AnalysisCrossCompetitor
  recommendation: AnalysisRecommendation
  confidence: AnalysisConfidence
  missing: AnalysisMissingItem[]
  assumptions: string[]
  savedAt: string
}
