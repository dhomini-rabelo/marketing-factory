import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'

export type AnalysisNotices = {
  partial: { coveredCount: number; totalCount: number; missingNames: string[] } | null
  outdated: { latestCollectedAt: string; analysisCollectedAt: string } | null
}

type AnalysisNoticesInput = {
  analysis: Pick<LinkedinAnalysisHttp, 'competitors' | 'missingCompetitors' | 'collectedAt'>
  approvedCount: number
  latestCollectedAt: string | null
}

const DATE_ONLY_LENGTH = 10
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/

export function formatAnalysisDate(value: string): string {
  const match = DATE_PATTERN.exec(value)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value
}

function isNewerCollection(latestCollectedAt: string, analysisCollectedAt: string): boolean {
  if (analysisCollectedAt.length <= DATE_ONLY_LENGTH) {
    return latestCollectedAt.slice(0, DATE_ONLY_LENGTH) > analysisCollectedAt
  }
  return new Date(latestCollectedAt).getTime() > new Date(analysisCollectedAt).getTime()
}

export function buildAnalysisNotices({
  analysis,
  approvedCount,
  latestCollectedAt,
}: AnalysisNoticesInput): AnalysisNotices {
  const coveredCount = analysis.competitors.length
  const isPartial = analysis.missingCompetitors.length > 0 || coveredCount < approvedCount
  const totalCount = Math.max(approvedCount, coveredCount + analysis.missingCompetitors.length)
  const outdated =
    latestCollectedAt !== null && isNewerCollection(latestCollectedAt, analysis.collectedAt)
      ? { latestCollectedAt, analysisCollectedAt: analysis.collectedAt }
      : null

  return {
    partial: isPartial ? { coveredCount, totalCount, missingNames: analysis.missingCompetitors } : null,
    outdated,
  }
}
