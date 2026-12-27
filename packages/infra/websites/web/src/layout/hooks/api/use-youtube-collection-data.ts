import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { getYoutubeCollection } from '@/api/requests/youtube-research'

export function useYoutubeCollectionData(projectId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.youtubeCollection(projectId),
    queryFn: () => getYoutubeCollection(projectId),
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
