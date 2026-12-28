import { apiFetch } from '@/api/client'
import type { ChannelAnalysis, ChannelSummary, SeoScore } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import type { ChannelsResponse, SeoScoreResponse } from '@/api/types'
import { ANALYSIS_NOT_FOUND_CODE, nullWhenNotFound } from '@/api/utils/not-saved'

export async function listChannels(projectId: string): Promise<ChannelSummary[]> {
  const response = await apiFetch<ChannelsResponse>(API_ROUTES.channels.list(projectId))
  return response.channels
}

export function getChannelAnalysis(projectId: string, channel: string): Promise<ChannelAnalysis | null> {
  const request = apiFetch<ChannelAnalysis>(API_ROUTES.channels.detail(projectId, channel))
  return nullWhenNotFound(request, ANALYSIS_NOT_FOUND_CODE)
}

export async function getSeoScore(projectId: string): Promise<SeoScore | null> {
  const response = await apiFetch<SeoScoreResponse>(API_ROUTES.seo.score(projectId))
  return response.seoScore
}
