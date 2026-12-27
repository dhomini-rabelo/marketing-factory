import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramBrandSheet } from '@/api/requests/instagram'

type UseInstagramBrandSheetDataInput = {
  projectId: string
  collectionId: string
  competitorId: string
  enabled: boolean
}

export function useInstagramBrandSheetData({
  projectId,
  collectionId,
  competitorId,
  enabled,
}: UseInstagramBrandSheetDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramBrandSheet({ projectId, collectionId, competitorId }),
    queryFn: () => getInstagramBrandSheet({ projectId, collectionId, competitorId }),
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
