import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'
import { ANALYSIS_PARTS } from '@/pages/channel/linkedin/utils/analysis-labels'

export type AnalysisPartLink = {
  id: string
  label: string
}

export function slugifyName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function buildCompetitorPartId(competitor: string): string {
  return `concorrente-${slugifyName(competitor)}`
}

export function hasConfidence({ confidence }: LinkedinAnalysisHttp): boolean {
  return confidence.rows.length > 0 || confidence.nullFields !== null || confidence.divergences.length > 0
}

export function hasBase({ base }: LinkedinAnalysisHttp): boolean {
  return base.files.length > 0 || base.samples.length > 0
}

export function hasRecommendation({ recommendation }: LinkedinAnalysisHttp): boolean {
  return recommendation.intro !== '' || recommendation.items.length > 0
}

function partsIf(isShown: boolean, ...parts: AnalysisPartLink[]): AnalysisPartLink[] {
  return isShown ? parts : []
}

export function buildAnalysisParts(analysis: LinkedinAnalysisHttp): AnalysisPartLink[] {
  const competitorParts = analysis.competitorReports.map((report) => ({
    id: buildCompetitorPartId(report.competitor),
    label: report.competitor,
  }))

  return [
    ANALYSIS_PARTS.summary,
    ...partsIf(hasBase(analysis), ANALYSIS_PARTS.base),
    ...competitorParts,
    ANALYSIS_PARTS.crossCompetitor,
    ...partsIf(hasRecommendation(analysis), ANALYSIS_PARTS.recommendation),
    ...partsIf(hasConfidence(analysis), ANALYSIS_PARTS.confidence),
    ...partsIf(analysis.missing.length > 0, ANALYSIS_PARTS.missing),
    ...partsIf(analysis.assumptions.length > 0, ANALYSIS_PARTS.assumptions),
  ]
}
