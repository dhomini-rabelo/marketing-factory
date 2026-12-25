import { useQuery } from '@tanstack/react-query'
import { ApiError } from '@/api/client'
import { QUERY_KEYS } from '@/api/query-keys'
import { getLinkedinAnalysisRequest } from '@/api/requests/linkedin-analysis'

const ANALYSIS_NOT_SAVED_CODE = 'LINKEDIN_ANALYSIS_NOT_FOUND'

type UseLinkedinAnalysisDataInput = {
  projectId: string
  enabled: boolean
}

export function useLinkedinAnalysisData({ projectId, enabled }: UseLinkedinAnalysisDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.linkedinAnalysis(projectId),
    queryFn: () => getLinkedinAnalysisRequest(projectId),
    enabled,
    retry: false,
  })

  const isNotSaved = query.error instanceof ApiError && query.error.code === ANALYSIS_NOT_SAVED_CODE

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isError: query.isError && !isNotSaved,
      error: query.error,
      isNotSaved,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}

export type UseLinkedinAnalysisDataResult = ReturnType<typeof useLinkedinAnalysisData>
