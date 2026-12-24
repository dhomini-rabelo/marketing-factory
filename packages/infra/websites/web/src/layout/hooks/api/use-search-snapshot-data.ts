import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getSearchSnapshot } from '@/api/requests/search-snapshot'

type UseSearchSnapshotDataInput = {
  projectId: string
  snapshotId: string
  enabled: boolean
}

export function useSearchSnapshotData({
  projectId,
  snapshotId,
  enabled,
}: UseSearchSnapshotDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.searchSnapshot(projectId, snapshotId),
    queryFn: () => getSearchSnapshot(projectId, snapshotId),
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
