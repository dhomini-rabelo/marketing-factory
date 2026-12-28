import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getYoutubeResearch } from '@/api/requests/youtube-research'

export function useYoutubeResearchData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.youtubeResearch(projectId),
    queryFn: () => getYoutubeResearch(projectId),
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isFetching: query.isFetching,
      isError: query.isError,
      error: query.error,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
