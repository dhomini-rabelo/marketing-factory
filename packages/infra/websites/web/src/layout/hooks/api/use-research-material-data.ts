import { useQuery } from '@tanstack/react-query'
import type { ResearchMaterialListItem } from '@/api/models/research-material'
import { QUERY_KEYS } from '@/api/query-keys'
import { getResearchMaterial } from '@/api/requests/research-material'

export function useResearchMaterialData({ projectId, research, id }: ResearchMaterialListItem) {
  const query = useQuery({
    queryKey: QUERY_KEYS.researchMaterial(projectId, research, id),
    queryFn: () => getResearchMaterial(projectId, research, id),
  })

  return {
    state: {
      material: query.data,
      hasFailed: query.data === undefined && query.errorUpdateCount > 0,
      isFetching: query.isFetching,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
