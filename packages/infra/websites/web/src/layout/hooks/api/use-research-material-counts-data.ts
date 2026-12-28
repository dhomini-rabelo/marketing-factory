import { useQuery } from '@tanstack/react-query'
import type { ResearchName } from '@/api/models/research-material'
import { QUERY_KEYS } from '@/api/query-keys'
import { getResearchMaterialCounts } from '@/api/requests/research-material'

export function useResearchMaterialCountsData(projectId: string, research: ResearchName) {
  const query = useQuery({
    queryKey: QUERY_KEYS.researchMaterialCounts(projectId, research),
    queryFn: () => getResearchMaterialCounts(projectId, research),
  })

  return {
    state: {
      counts: query.data?.counts,
      hasFailed: query.data === undefined && query.errorUpdateCount > 0,
      isFetching: query.isFetching,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
