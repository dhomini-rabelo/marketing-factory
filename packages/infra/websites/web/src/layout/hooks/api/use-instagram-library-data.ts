import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramLibrary } from '@/api/requests/instagram'

type UseInstagramLibraryDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramLibraryData({ projectId, collectionId, enabled }: UseInstagramLibraryDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramLibrary(projectId, collectionId),
    queryFn: () => getInstagramLibrary(projectId, collectionId),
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
