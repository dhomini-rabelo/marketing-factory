import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getLinkedinAnalysisRequest } from '@/api/requests/linkedin-analysis'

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

  return {
    state: {
      data: query.data ?? undefined,
      isLoading: query.isLoading,
      isFetching: query.isFetching,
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
