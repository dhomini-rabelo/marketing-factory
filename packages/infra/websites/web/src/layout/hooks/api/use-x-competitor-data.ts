import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getXCompetitor } from '@/api/requests/x'

type UseXCompetitorDataInput = {
  projectId: string
  roundId: string
  competitorName: string
  enabled: boolean
}

export function useXCompetitorData({ projectId, roundId, competitorName, enabled }: UseXCompetitorDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.xCompetitor(projectId, roundId, competitorName),
    queryFn: () => getXCompetitor(projectId, roundId, competitorName),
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
