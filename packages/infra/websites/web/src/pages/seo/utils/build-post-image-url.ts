import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'

type PostImageUrlInput = {
  projectId: string
  date: string
  title: string
  slot: number
}

export function buildPostImageUrl(input: PostImageUrlInput): string {
  const query = new URLSearchParams({ date: input.date, title: input.title, slot: String(input.slot) })
  return `${API_URL}${API_ROUTES.calendarPosts.images(input.projectId)}?${query.toString()}`
}
