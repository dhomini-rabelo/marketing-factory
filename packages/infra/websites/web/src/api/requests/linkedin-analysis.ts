import { apiFetch } from '@/api/client'
import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'
import { API_ROUTES } from '@/api/routes'
import { LINKEDIN_ANALYSIS_NOT_FOUND_CODE, nullWhenNotFound } from '@/api/utils/not-saved'

export function getLinkedinAnalysisRequest(projectId: string): Promise<LinkedinAnalysisHttp | null> {
  const request = apiFetch<LinkedinAnalysisHttp>(API_ROUTES.linkedinAnalysis.detail(projectId))
  return nullWhenNotFound(request, LINKEDIN_ANALYSIS_NOT_FOUND_CODE)
}
