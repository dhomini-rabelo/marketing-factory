import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getXRound } from '@/api/requests/x'

type UseXRoundDataInput = {
  projectId: string
  roundId: string
  enabled: boolean
}

export function useXRoundData({ projectId, roundId, enabled }: UseXRoundDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.xRound(projectId, roundId),
    queryFn: () => getXRound(projectId, roundId),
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
