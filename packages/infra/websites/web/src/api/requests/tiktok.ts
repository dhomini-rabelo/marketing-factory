import { apiFetch } from '@/api/client'
import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { API_ROUTES } from '@/api/routes'
import type { TiktokRoundsResponse } from '@/api/types'

export async function listTiktokRounds(projectId: string): Promise<TiktokRoundSummary[]> {
  const response = await apiFetch<TiktokRoundsResponse>(API_ROUTES.tiktok.rounds(projectId))
  return response.rounds
}
