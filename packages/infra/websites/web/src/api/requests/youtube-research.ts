import { apiFetch } from '@/api/client'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'

export function getYoutubeResearch(projectId: string): Promise<YoutubeResearch> {
  return apiFetch<YoutubeResearch>(API_ROUTES.youtube.research(projectId))
}
