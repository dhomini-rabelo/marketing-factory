import { apiFetch } from '@/api/client'
import type {
  InstagramComparisons,
  InstagramAnswers,
  InstagramBrandSheet,
  InstagramCollectedLinks,
  InstagramCollectionProgress,
  InstagramCollectionSummary,
  InstagramCreators,
  InstagramExternalPages,
  InstagramLibrary,
  InstagramPostDetail,
  InstagramSummaryResponse,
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

export function getInstagramComparisons(
  projectId: string,
  collectionId: string,
): Promise<InstagramComparisons> {
  return apiFetch<InstagramComparisons>(API_ROUTES.instagram.comparisons(projectId, collectionId))
}

export function getInstagramCreators(
  projectId: string,
  collectionId: string,
): Promise<InstagramCreators> {
  return apiFetch<InstagramCreators>(API_ROUTES.instagram.creators(projectId, collectionId))
}

export function getInstagramExternalPages(
  projectId: string,
  collectionId: string,
): Promise<InstagramExternalPages> {
  return apiFetch<InstagramExternalPages>(
    API_ROUTES.instagram.externalPages(projectId, collectionId),
  )
}

export function getInstagramAnswers(
  projectId: string,
  collectionId: string,
): Promise<InstagramAnswers> {
  return apiFetch<InstagramAnswers>(API_ROUTES.instagram.answers(projectId, collectionId))
}

export function getInstagramSummary(
  projectId: string,
  collectionId: string,
): Promise<InstagramSummaryResponse> {
  return apiFetch<InstagramSummaryResponse>(
    API_ROUTES.instagram.summary(projectId, collectionId),
  )
}

export function getInstagramBrandSheet(params: {
  projectId: string
  collectionId: string
  competitorId: string
}): Promise<InstagramBrandSheet> {
  return apiFetch<InstagramBrandSheet>(API_ROUTES.instagram.brandSheet(params))
}

export function getInstagramPost(params: {
  projectId: string
  collectionId: string
  code: string
}): Promise<InstagramPostDetail> {
  return apiFetch<InstagramPostDetail>(API_ROUTES.instagram.post(params))
}
