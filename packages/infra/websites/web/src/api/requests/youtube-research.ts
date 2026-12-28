import { apiFetch } from '@/api/client'
import type { YoutubeCollection } from '@/api/models/youtube-collection'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'
import {
  nullWhenNotFound,
  YOUTUBE_COLLECTION_NOT_FOUND_CODE,
  YOUTUBE_RESEARCH_NOT_FOUND_CODE,
} from '@/api/utils/not-saved'

export function getYoutubeResearch(projectId: string): Promise<YoutubeResearch | null> {
  const request = apiFetch<YoutubeResearch>(API_ROUTES.youtube.research(projectId))
  return nullWhenNotFound(request, YOUTUBE_RESEARCH_NOT_FOUND_CODE)
}

export function getYoutubeCollection(projectId: string): Promise<YoutubeCollection | null> {
  const request = apiFetch<YoutubeCollection>(API_ROUTES.youtube.collection(projectId))
  return nullWhenNotFound(request, YOUTUBE_COLLECTION_NOT_FOUND_CODE)
}
