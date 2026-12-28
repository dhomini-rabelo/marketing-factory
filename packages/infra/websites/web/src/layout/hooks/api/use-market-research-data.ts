import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getMarketResearch } from '@/api/requests/market-research'

export function useMarketResearchData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.marketResearch(projectId),
    queryFn: () => getMarketResearch(projectId),
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isFetching: query.isFetching,
      isError: query.isError,
      error: query.error,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
