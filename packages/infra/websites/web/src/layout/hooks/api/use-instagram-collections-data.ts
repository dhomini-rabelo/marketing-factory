import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { listInstagramCollections } from '@/api/requests/instagram'

export function useInstagramCollectionsData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramCollections(projectId),
    queryFn: () => listInstagramCollections(projectId),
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
