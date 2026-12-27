import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramPost } from '@/api/requests/instagram'

type UseInstagramPostDataInput = {
  projectId: string
  collectionId: string
  code: string
  enabled: boolean
}

export function useInstagramPostData({ projectId, collectionId, code, enabled }: UseInstagramPostDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramPost({ projectId, collectionId, code }),
    queryFn: () => getInstagramPost({ projectId, collectionId, code }),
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
