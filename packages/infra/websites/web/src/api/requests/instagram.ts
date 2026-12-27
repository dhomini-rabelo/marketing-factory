import { apiFetch } from '@/api/client'
import type {
  InstagramCollectedLinks,
  InstagramCollectionProgress,
  InstagramCollectionSummary,
  InstagramLibrary,
  InstagramPostDetail,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import type { InstagramCollectionsResponse } from '@/api/types'

export async function listInstagramCollections(
  projectId: string,
): Promise<InstagramCollectionSummary[]> {
  const response = await apiFetch<InstagramCollectionsResponse>(
    API_ROUTES.instagram.collections(projectId),
  )
  return response.collections
}

export function getInstagramCollection(
  projectId: string,
  collectionId: string,
): Promise<InstagramCollectionProgress> {
  return apiFetch<InstagramCollectionProgress>(
    API_ROUTES.instagram.collection(projectId, collectionId),
  )
}

export function listInstagramLinks(
  projectId: string,
  collectionId: string,
): Promise<InstagramCollectedLinks> {
  return apiFetch<InstagramCollectedLinks>(API_ROUTES.instagram.links(projectId, collectionId))
}

export function getInstagramLibrary(
  projectId: string,
  collectionId: string,
): Promise<InstagramLibrary> {
  return apiFetch<InstagramLibrary>(API_ROUTES.instagram.library(projectId, collectionId))
}

export function getInstagramPost(params: {
  projectId: string
  collectionId: string
  code: string
}): Promise<InstagramPostDetail> {
  return apiFetch<InstagramPostDetail>(API_ROUTES.instagram.post(params))
}
