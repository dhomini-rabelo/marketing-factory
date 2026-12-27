import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getXIndicators } from '@/api/requests/x'

type UseXIndicatorsDataInput = {
  projectId: string
  roundId: string
  enabled: boolean
}

export function useXIndicatorsData({ projectId, roundId, enabled }: UseXIndicatorsDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.xIndicators(projectId, roundId),
    queryFn: () => getXIndicators(projectId, roundId),
    enabled,
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isError: query.isError,
      error: query.error,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
