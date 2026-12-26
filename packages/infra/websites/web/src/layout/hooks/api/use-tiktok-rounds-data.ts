import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { listTiktokRounds } from '@/api/requests/tiktok'

export function useTiktokRoundsData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.tiktokRounds(projectId),
    queryFn: () => listTiktokRounds(projectId),
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isFetched: query.isFetched,
      isError: query.isError,
      error: query.error,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
