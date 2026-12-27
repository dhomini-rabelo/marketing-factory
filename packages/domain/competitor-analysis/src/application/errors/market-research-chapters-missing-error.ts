import type { MarketChapterId } from '@domain/competitor-analysis/enterprise/entities/market-research'

export class MarketResearchChaptersMissingError extends Error {
  constructor(readonly missingChapters: MarketChapterId[]) {
    super('MarketResearchChaptersMissingError')
  }
}
