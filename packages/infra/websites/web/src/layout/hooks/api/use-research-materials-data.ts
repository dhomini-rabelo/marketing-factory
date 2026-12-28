import { useInfiniteQuery } from '@tanstack/react-query'
import type { ResearchMaterialKind, ResearchName } from '@/api/models/research-material'
import { QUERY_KEYS } from '@/api/query-keys'
import { getResearchMaterialPage } from '@/api/requests/research-material'
import { findNextMaterialOffset } from '@/layout/utils/research/research-material'

export function useResearchMaterialsData(projectId: string, research: ResearchName, kind: ResearchMaterialKind) {
  const query = useInfiniteQuery({
    queryKey: QUERY_KEYS.researchMaterials(projectId, research, kind),
    queryFn: ({ pageParam }) => getResearchMaterialPage({ projectId, research, kind, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => findNextMaterialOffset(lastPage, pages),
    refetchOnWindowFocus: false,
  })

  return {
    state: {
      items: query.data?.pages.flatMap((page) => page.items),
      hasFailed: query.data === undefined && query.errorUpdateCount > 0,
      isFetching: query.isFetching,
      hasNextPage: query.hasNextPage,
      hasNextPageFailed: query.isFetchNextPageError,
      isFetchingNextPage: query.isFetchingNextPage,
    },
    actions: {
      refetch: query.refetch,
      fetchNextPage: query.fetchNextPage,
    },
  }
}
