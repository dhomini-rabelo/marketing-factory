import { useQueries } from '@tanstack/react-query'
import { ApiError } from '@/api/client'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { QUERY_KEYS } from '@/api/query-keys'
import { getLinkedinCompetitorRequest } from '@/api/requests/linkedin-competitor'
import { useLinkedinCompetitorsData } from '@/layout/hooks/api/use-linkedin-competitors-data'

const POSTS_NOT_FOUND_CODE = 'LINKEDIN_POSTS_NOT_FOUND'

type UseLinkedinCompetitorsFullDataInput = {
  projectId: string
  enabled: boolean
}

function isPostsNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.code === POSTS_NOT_FOUND_CODE
}

export function useLinkedinCompetitorsFullData({
  projectId,
  enabled,
}: UseLinkedinCompetitorsFullDataInput) {
  const listRequest = useLinkedinCompetitorsData({ projectId, enabled })
  const summaries = listRequest.state.data ?? []

  const detailQueries = useQueries({
    queries: summaries.map((summary) => ({
      queryKey: QUERY_KEYS.linkedinCompetitor(projectId, summary.name),
      queryFn: () => getLinkedinCompetitorRequest(projectId, summary.name),
      retry: false,
    })),
  })

  const competitors = detailQueries
    .map((query) => query.data)
    .filter((data): data is LinkedinCompetitorHttp => data !== undefined)

  const isLoading = listRequest.state.isLoading || detailQueries.some((query) => query.isLoading)
  const hasError =
    listRequest.state.isError ||
    detailQueries.some((query) => query.isError && !isPostsNotFound(query.error))

  function refetch() {
    listRequest.actions.refetch()
    detailQueries.forEach((query) => query.refetch())
  }

  return {
    state: { competitors, isLoading, hasError },
    actions: { refetch },
  }
}
