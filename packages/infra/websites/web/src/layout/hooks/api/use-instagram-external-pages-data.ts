import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramExternalPages } from '@/api/requests/instagram'

type UseInstagramExternalPagesDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramExternalPagesData({ projectId, collectionId, enabled }: UseInstagramExternalPagesDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramExternalPages(projectId, collectionId),
    queryFn: () => getInstagramExternalPages(projectId, collectionId),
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
