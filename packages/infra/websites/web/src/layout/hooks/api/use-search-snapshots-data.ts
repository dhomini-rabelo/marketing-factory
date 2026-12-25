import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { listSearchSnapshots } from '@/api/requests/search-snapshot'

export function useSearchSnapshotsData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.searchSnapshots(projectId),
    queryFn: () => listSearchSnapshots(projectId),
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
