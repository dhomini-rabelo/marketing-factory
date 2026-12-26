import { Entity, ID } from '@domain/base'

export type LinkedinAnalysisCertainty = 'alta' | 'média' | 'baixa'

export type LinkedinAnalysisFindingKind = 'fact' | 'inference' | 'unknown'

export type LinkedinAnalysisEvidence = {
  statement: string
  ref?: string
  url?: string
  competitor?: string
}

export type LinkedinAnalysisBlock =
  | {
      type: 'finding'
      kind: LinkedinAnalysisFindingKind
      text: string
      evidences?: LinkedinAnalysisEvidence[]
    }
  | { type: 'table'; caption?: string; columns: string[]; rows: string[][] }
  | { type: 'note'; text: string }

export type LinkedinAnalysisUnknown = { item: string; searchedIn: string }

export type LinkedinAnalysisOpening = {
  question: string
  answer: string
  certainty: LinkedinAnalysisCertainty
  certaintyReason: string
  unknowns: LinkedinAnalysisUnknown[]
}

export type LinkedinAnalysisConclusion = {
  text: string
  kind: LinkedinAnalysisFindingKind
  certainty: LinkedinAnalysisCertainty
  evidences: LinkedinAnalysisEvidence[]
}

export type LinkedinAnalysisBase = {
  files: { name: string; use: string }[]
  samples: { competitor: string; rows: { label: string; value: string }[] }[]
}

export type LinkedinAnalysisSection = {
  id: string
  title: string
  blocks: LinkedinAnalysisBlock[]
}

export type LinkedinAnalysisCompetitorReport = {
  competitor: string
  sections: LinkedinAnalysisSection[]
}

export type LinkedinAnalysisCrossCompetitor = {
  status: 'not_possible' | 'done'
  blocks: LinkedinAnalysisBlock[]
}

export type LinkedinAnalysisRecommendationItem = {
  title: string
  kind: 'hypothesis' | 'gap'
  text: string
  evidence: string
  test?: string
}

export type LinkedinAnalysisRecommendation = {
  intro: string
  items: LinkedinAnalysisRecommendationItem[]
}

export type LinkedinAnalysisConfidence = {
  rows: { claim: string; sample: string; level: string; reason: string }[]
  nullFields: string | null
  divergences: string[]
}

export type LinkedinAnalysisMissing = { title: string; text: string; answers: string }

export type LinkedinAnalysisPayload = {
  schema: string
  analyzedAt: string
  collectedAt: string
  collectionFolder: string
  competitors: string[]
  missingCompetitors: string[]
  opening: LinkedinAnalysisOpening
  conclusions: LinkedinAnalysisConclusion[]
  base: LinkedinAnalysisBase
  competitorReports: LinkedinAnalysisCompetitorReport[]
  crossCompetitor: LinkedinAnalysisCrossCompetitor
  recommendation: LinkedinAnalysisRecommendation
  confidence: LinkedinAnalysisConfidence
  missing: LinkedinAnalysisMissing[]
  assumptions: string[]
}

export interface LinkedinAnalysisProps {
  projectId: ID
  data: LinkedinAnalysisPayload
  savedAt: string
}

export class LinkedinAnalysis extends Entity<LinkedinAnalysisProps> {
  static create(props: LinkedinAnalysisProps) {
    return new LinkedinAnalysis(props)
  }

  static reference(id: ID, props: LinkedinAnalysisProps) {
    return new LinkedinAnalysis(props, id)
  }
}
