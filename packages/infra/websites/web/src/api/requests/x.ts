import { apiFetch } from '@/api/client'
import type { XCompetitor, XIndicators, XRound, XRoundSummary } from '@/api/models/x'
import { API_ROUTES } from '@/api/routes'
import type { XRoundsResponse } from '@/api/types'

export async function listXRounds(projectId: string): Promise<XRoundSummary[]> {
  const response = await apiFetch<XRoundsResponse>(API_ROUTES.xResearch.rounds(projectId))
  return response.rounds
}

export function getXRound(projectId: string, roundId: string): Promise<XRound> {
  return apiFetch<XRound>(API_ROUTES.xResearch.round(projectId, roundId))
}

export function getXIndicators(projectId: string, roundId: string): Promise<XIndicators> {
  return apiFetch<XIndicators>(API_ROUTES.xResearch.indicators(projectId, roundId))
}

export function getXCompetitor(
  projectId: string,
  roundId: string,
  competitorName: string,
): Promise<XCompetitor> {
  return apiFetch<XCompetitor>(API_ROUTES.xResearch.competitor(projectId, roundId, competitorName))
}
