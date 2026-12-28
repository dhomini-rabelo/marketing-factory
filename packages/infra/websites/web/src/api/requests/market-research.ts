import { apiFetch } from '@/api/client'
import type { MarketResearch } from '@/api/models/market-research'
import { API_ROUTES } from '@/api/routes'
import { MARKET_RESEARCH_NOT_FOUND_CODE, nullWhenNotFound } from '@/api/utils/not-saved'

export function getMarketResearch(projectId: string): Promise<MarketResearch | null> {
  const request = apiFetch<MarketResearch>(API_ROUTES.marketResearch.detail(projectId))
  return nullWhenNotFound(request, MARKET_RESEARCH_NOT_FOUND_CODE)
}
