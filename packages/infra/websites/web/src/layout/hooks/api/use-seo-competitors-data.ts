import { useQueries } from '@tanstack/react-query'
import type { SeoCompetitor } from '@/api/models/seo'
import { QUERY_KEYS } from '@/api/query-keys'
import { getSeoCompetitor } from '@/api/requests/seo'

type UseSeoCompetitorsDataInput = {
  projectId: string
  roundId: string
  competitorNames: string[]
  enabled: boolean
}

export function useSeoCompetitorsData({ projectId, roundId, competitorNames, enabled }: UseSeoCompetitorsDataInput) {
  const queries = useQueries({
    queries: competitorNames.map((name) => ({
      queryKey: QUERY_KEYS.seoCompetitor(projectId, roundId, name),
      queryFn: () => getSeoCompetitor(projectId, roundId, name),
      enabled,
    })),
  })
  const data: SeoCompetitor[] = queries.flatMap((query) => (query.data ? [query.data] : []))

  function refetch() {
    queries.forEach((query) => query.refetch())
  }

  return {
    state: {
      data,
      isLoading: queries.some((query) => query.isLoading),
      isError: queries.some((query) => query.isError),
    },
    actions: { refetch },
  }
}
