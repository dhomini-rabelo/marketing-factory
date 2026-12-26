import { ApiError, apiFetch } from '@/api/client'
import type { YoutubeCollection } from '@/api/models/youtube-collection'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'

const COLLECTION_NOT_FOUND_CODE = 'YOUTUBE_COLLECTION_NOT_FOUND'

export function getYoutubeResearch(projectId: string): Promise<YoutubeResearch> {
  return apiFetch<YoutubeResearch>(API_ROUTES.youtube.research(projectId))
}

export async function getYoutubeCollection(projectId: string): Promise<YoutubeCollection | null> {
  try {
    return await apiFetch<YoutubeCollection>(API_ROUTES.youtube.collection(projectId))
  } catch (error) {
    if (error instanceof ApiError && error.code === COLLECTION_NOT_FOUND_CODE) return null

    throw error
  }
}
