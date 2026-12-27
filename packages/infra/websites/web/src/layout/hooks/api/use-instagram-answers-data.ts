import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getInstagramAnswers } from '@/api/requests/instagram'

type UseInstagramAnswersDataInput = {
  projectId: string
  collectionId: string
  enabled: boolean
}

export function useInstagramAnswersData({ projectId, collectionId, enabled }: UseInstagramAnswersDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.instagramAnswers(projectId, collectionId),
    queryFn: () => getInstagramAnswers(projectId, collectionId),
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
