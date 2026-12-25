import { useMemo } from 'react'
import type { CalendarPostContent } from '@/api/models/calendar-post'
import { useCalendarPostsData } from '@/layout/hooks/api/use-calendar-posts-data'
import { buildPostKey } from '@/pages/seo/utils/build-post-key'

type UsePostContentsDataInput = {
  projectId: string
  enabled: boolean
}

export function usePostContentsData({ projectId, enabled }: UsePostContentsDataInput) {
  const { state, actions } = useCalendarPostsData({ projectId, enabled })
  const posts = state.data

  const contentsByPost = useMemo(() => {
    if (!posts) return null
    return new Map<string, CalendarPostContent>(posts.map((post) => [buildPostKey(post.date, post.title), post]))
  }, [posts])

  return {
    state: { contentsByPost, isLoading: state.isLoading, isError: state.isError },
    actions,
  }
}
