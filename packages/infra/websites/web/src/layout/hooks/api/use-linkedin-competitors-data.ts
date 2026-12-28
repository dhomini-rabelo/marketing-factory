import { useQuery } from '@tanstack/react-query'
import { ApiError } from '@/api/client'
import { QUERY_KEYS } from '@/api/query-keys'
import { listLinkedinCompetitorsRequest } from '@/api/requests/linkedin-competitor'

type UseLinkedinCompetitorsDataInput = {
  projectId: string
  enabled: boolean
}

export function useLinkedinCompetitorsData({ projectId, enabled }: UseLinkedinCompetitorsDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.linkedinCompetitors(projectId),
    queryFn: () => listLinkedinCompetitorsRequest(projectId),
    enabled,
    retry: false,
  })

  const isNotFound = query.error instanceof ApiError && query.error.status === 404

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isFetched: query.isFetched,
      isFetching: query.isFetching,
      isError: query.isError && !isNotFound,
      error: query.error,
      hasFailedBefore: query.errorUpdateCount > 0,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
