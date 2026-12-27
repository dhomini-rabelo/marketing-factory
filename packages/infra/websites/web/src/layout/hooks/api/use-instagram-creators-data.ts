import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramCreators } from '@/api/requests/instagram'

type UseInstagramCreatorsDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramCreatorsData({ projectId, collectionId, enabled }: UseInstagramCreatorsDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramCreators(projectId, collectionId),
    queryFn: () => getInstagramCreators(projectId, collectionId),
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
