import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { listXRounds } from '@/api/requests/x'

type UseXRoundsDataInput = {
  projectId: string
  enabled: boolean
}

export function useXRoundsData({ projectId, enabled }: UseXRoundsDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.xRounds(projectId),
    queryFn: () => listXRounds(projectId),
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
