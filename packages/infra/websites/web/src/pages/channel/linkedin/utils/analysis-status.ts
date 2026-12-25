import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'
import { buildAnalysisNotices, formatAnalysisDate } from '@/pages/channel/linkedin/utils/analysis-notices'

export type AnalysisState = 'loading' | 'unavailable' | 'not-done' | 'done' | 'outdated'

export type AnalysisStatus = {
  state: AnalysisState
  label: string | null
}

export type AnalysisRequestState = {
  isLoading: boolean
  isError: boolean
  isNotSaved: boolean
  data: Pick<LinkedinAnalysisHttp, 'analyzedAt' | 'collectedAt' | 'competitors' | 'missingCompetitors'> | undefined
}

type BuildAnalysisStatusInput = {
  request: AnalysisRequestState
  latestCollectedAt: string | null
}

export function buildAnalysisStatus({ request, latestCollectedAt }: BuildAnalysisStatusInput): AnalysisStatus {
  if (request.isLoading) return { state: 'loading', label: null }
  if (request.isError) return { state: 'unavailable', label: 'Não foi possível ler o estado da análise' }
  if (request.isNotSaved || !request.data) return { state: 'not-done', label: 'Análise: não feita' }

  const analysis = request.data
  const { outdated } = buildAnalysisNotices({ analysis, approvedCount: 0, latestCollectedAt })
  if (outdated) {
    return {
      state: 'outdated',
      label: `Análise desatualizada: a coleta de ${formatAnalysisDate(outdated.latestCollectedAt)} é mais nova que a análise de ${formatAnalysisDate(analysis.analyzedAt)}`,
    }
  }

  return { state: 'done', label: `Análise feita em ${formatAnalysisDate(analysis.analyzedAt)}` }
}
