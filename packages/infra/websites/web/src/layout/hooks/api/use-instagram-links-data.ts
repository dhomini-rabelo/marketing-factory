import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { listInstagramLinks } from '@/api/requests/instagram'

type UseInstagramLinksDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramLinksData({ projectId, collectionId, enabled }: UseInstagramLinksDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramLinks(projectId, collectionId),
    queryFn: () => listInstagramLinks(projectId, collectionId),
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
