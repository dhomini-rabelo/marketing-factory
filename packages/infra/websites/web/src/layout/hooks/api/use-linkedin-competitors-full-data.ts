import { useQueries } from '@tanstack/react-query'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { QUERY_KEYS } from '@/api/query-keys'
import { getLinkedinCompetitorRequest } from '@/api/requests/linkedin-competitor'
import { useLinkedinCompetitorsData } from '@/layout/hooks/api/use-linkedin-competitors-data'

type UseLinkedinCompetitorsFullDataInput = {
  projectId: string
  enabled: boolean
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
    .filter((data): data is LinkedinCompetitorHttp => data != null)

  const isLoadingDetails = detailQueries.some((query) => query.isLoading && !query.isFetched)
  const isRecovering = listRequest.state.hasFailedBefore && isLoadingDetails
  const isLoading =
    (listRequest.state.isLoading && !listRequest.state.isFetched) || (isLoadingDetails && !isRecovering)
  const hasListError =
    listRequest.state.isError || (listRequest.state.isLoading && listRequest.state.isFetched)
  const hasError =
    hasListError ||
    isRecovering ||
    detailQueries.some((query) => query.isError || (query.isLoading && query.isFetched))

  const isRetrying =
    (hasListError && listRequest.state.isFetching) ||
    isRecovering ||
    detailQueries.some((query) => query.isFetching && query.isFetched && !query.isSuccess)

  function refetch() {
    listRequest.actions.refetch()
    detailQueries.forEach((query) => query.refetch())
  }

  return {
    state: { competitors, isLoading, hasError, isRetrying },
    actions: { refetch },
  }
}
