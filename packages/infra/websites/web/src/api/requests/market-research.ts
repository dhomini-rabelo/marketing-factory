import { apiFetch } from '@/api/client'
import type { MarketResearch } from '@/api/models/market-research'
import { API_ROUTES } from '@/api/routes'

export function getMarketResearch(projectId: string): Promise<MarketResearch> {
  return apiFetch<MarketResearch>(API_ROUTES.marketResearch.detail(projectId))
}
