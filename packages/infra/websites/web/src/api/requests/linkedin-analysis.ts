import { apiFetch } from '@/api/client'
import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'
import { API_ROUTES } from '@/api/routes'

export function getLinkedinAnalysisRequest(projectId: string): Promise<LinkedinAnalysisHttp> {
  return apiFetch<LinkedinAnalysisHttp>(API_ROUTES.linkedinAnalysis.detail(projectId))
}
