import { apiFetch } from '@/api/client'
import type { CalendarPostContent } from '@/api/models/calendar-post'
import { API_ROUTES } from '@/api/routes'
import type { CalendarPostsResponse } from '@/api/types'

export async function listCalendarPosts(projectId: string): Promise<CalendarPostContent[]> {
  const response = await apiFetch<CalendarPostsResponse>(API_ROUTES.calendarPosts.list(projectId))
  return response.posts
}
