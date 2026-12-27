import type { HomeMarket } from '@domain/competitor-analysis/enterprise/entities/market-research'

export class MarketResearchHomeMarketMismatchError extends Error {
  constructor(readonly savedHomeMarket: HomeMarket) {
    super('MarketResearchHomeMarketMismatchError')
  }
}
