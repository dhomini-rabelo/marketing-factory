import type { HomeMarket, MarketChapterId } from '@/api/models/market-research'
import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

export function buildMarketResearchScope(homeMarket: HomeMarket): ResearchScope<MarketChapterId> {
  return {
    chapters: MARKET_CHAPTERS,
    markets: {
      home: { key: 'home', label: homeMarket.name },
      abroad: { key: 'abroad', label: 'Exterior' },
    },
  }
}
