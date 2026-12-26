import { ID } from '@domain/base'
import { MarketResearchChapter } from '@domain/competitor-analysis/enterprise/entities/market-research'

export abstract class MarketResearchRepository {
  abstract replaceForChapter(
    chapter: MarketResearchChapter,
  ): Promise<{ chapter: MarketResearchChapter; wasCreated: boolean }>
  abstract listByProject(projectId: ID): Promise<MarketResearchChapter[]>
}
