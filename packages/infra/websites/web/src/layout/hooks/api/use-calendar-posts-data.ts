import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/api/query-keys'
import { listCalendarPosts } from '@/api/requests/calendar-post'

type UseCalendarPostsDataInput = {
  projectId: string
  enabled: boolean
}

export function useCalendarPostsData({ projectId, enabled }: UseCalendarPostsDataInput) {
  const query = useQuery({
    queryKey: QUERY_KEYS.calendarPosts(projectId),
    queryFn: () => listCalendarPosts(projectId),
    enabled,
  })

  return {
    state: {
      data: query.data,
      isLoading: query.isLoading,
      isError: query.isError,
      error: query.error,
    },
    actions: {
      refetch: query.refetch,
    },
  }
}
