import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getTiktokRound } from '@/api/requests/tiktok'

type UseTiktokRoundDataInput = {
  projectId: string
  roundId: string
  enabled: boolean
}

export function useTiktokRoundData({ projectId, roundId, enabled }: UseTiktokRoundDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.tiktokRound(projectId, roundId),
    queryFn: () => getTiktokRound(projectId, roundId),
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
