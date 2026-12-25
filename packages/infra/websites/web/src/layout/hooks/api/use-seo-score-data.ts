import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getSeoScore } from '@/api/requests/channel'

export function useSeoScoreData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.seoScore(projectId),
    queryFn: () => getSeoScore(projectId),
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isError: query.isError,
    },
  }
}
