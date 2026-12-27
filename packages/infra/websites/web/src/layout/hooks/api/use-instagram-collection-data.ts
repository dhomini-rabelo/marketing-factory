import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramCollection } from '@/api/requests/instagram'

type UseInstagramCollectionDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramCollectionData({ projectId, collectionId, enabled }: UseInstagramCollectionDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramCollection(projectId, collectionId),
    queryFn: () => getInstagramCollection(projectId, collectionId),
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
