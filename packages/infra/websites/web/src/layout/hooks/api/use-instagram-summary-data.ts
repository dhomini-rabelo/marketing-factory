import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramSummary } from '@/api/requests/instagram'

type UseInstagramSummaryDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramSummaryData({ projectId, collectionId, enabled }: UseInstagramSummaryDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramSummary(projectId, collectionId),
    queryFn: () => getInstagramSummary(projectId, collectionId),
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
