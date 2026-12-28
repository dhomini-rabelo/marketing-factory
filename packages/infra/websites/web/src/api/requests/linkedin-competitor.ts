import { apiFetch } from '@/api/client'
import type {
  LinkedinCompetitorHttp,
  LinkedinCompetitorSummaryHttp,
} from '@/api/models/linkedin-competitor'
import { API_ROUTES } from '@/api/routes'
import { LINKEDIN_POSTS_NOT_FOUND_CODE, nullWhenNotFound } from '@/api/utils/not-saved'

type LinkedinCompetitorsResponse = {
  competitors: LinkedinCompetitorSummaryHttp[]
}

export async function listLinkedinCompetitorsRequest(
  projectId: string,
): Promise<LinkedinCompetitorSummaryHttp[]> {
  const response = await apiFetch<LinkedinCompetitorsResponse>(
    API_ROUTES.linkedinCompetitors.list(projectId),
  )
  return response.competitors
}

export function getLinkedinCompetitorRequest(
  projectId: string,
  competitorName: string,
): Promise<LinkedinCompetitorHttp | null> {
  const request = apiFetch<LinkedinCompetitorHttp>(
    API_ROUTES.linkedinCompetitors.detail(projectId, competitorName),
  )
  return nullWhenNotFound(request, LINKEDIN_POSTS_NOT_FOUND_CODE)
}
