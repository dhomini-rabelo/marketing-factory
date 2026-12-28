import { useQueries } from '@tanstack/react-query'
import { useState } from 'react'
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
  const [recoveredErrorAt, setRecoveredErrorAt] = useState(0)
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
  const isRecovering = listRequest.state.errorUpdatedAt > recoveredErrorAt && isLoadingDetails
  const isLoading =
    (listRequest.state.isLoading && !listRequest.state.isFetched) || (isLoadingDetails && !isRecovering)
  const hasListError =
    listRequest.state.isError || (listRequest.state.isLoading && listRequest.state.isFetched)
  const hasRecovered = listRequest.state.data !== undefined && !hasListError && !isLoadingDetails
  if (hasRecovered && listRequest.state.errorUpdatedAt > recoveredErrorAt) {
    setRecoveredErrorAt(listRequest.state.errorUpdatedAt)
  }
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
