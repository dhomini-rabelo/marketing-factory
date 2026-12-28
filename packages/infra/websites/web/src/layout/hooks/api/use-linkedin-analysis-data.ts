import { useQuery } from '@tanstack/react-query'
import { ApiError } from '@/api/client'
import { QUERY_KEYS } from '@/api/query-keys'
import { getLinkedinAnalysisRequest } from '@/api/requests/linkedin-analysis'

const ANALYSIS_NOT_SAVED_CODE = 'LINKEDIN_ANALYSIS_NOT_FOUND'

type UseLinkedinAnalysisDataInput = {
  projectId: string
  enabled: boolean
}

async function fetchSavedAnalysis(projectId: string) {
  try {
    return await getLinkedinAnalysisRequest(projectId)
  } catch (error) {
    if (error instanceof ApiError && error.code === ANALYSIS_NOT_SAVED_CODE) return null
    throw error
  }
}

export function useLinkedinAnalysisData({ projectId, enabled }: UseLinkedinAnalysisDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.linkedinAnalysis(projectId),
    queryFn: () => fetchSavedAnalysis(projectId),
    enabled,
    retry: false,
  })

  return {
    state: {
      data: query.data ?? undefined,
      isLoading: query.isLoading,
      isFetched: query.isFetched,
      isError: query.isError,
      error: query.error,
      isNotSaved: query.data === null && !query.isError,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}

export type UseLinkedinAnalysisDataResult = ReturnType<typeof useLinkedinAnalysisData>
