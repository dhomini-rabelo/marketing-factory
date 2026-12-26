import { ID } from '@domain/base'
import { MarketResearchRepository } from '@domain/competitor-analysis/application/repositories/market-research'
import { MarketResearchChapter } from '@domain/competitor-analysis/enterprise/entities/market-research'

export class InMemoryMarketResearchRepository extends MarketResearchRepository {
  public items: MarketResearchChapter[] = []

  async replaceForChapter(
    chapter: MarketResearchChapter,
  ): Promise<{ chapter: MarketResearchChapter; wasCreated: boolean }> {
    const index = this.items.findIndex(
      (item) =>
        item.props.projectId.isEqual(chapter.props.projectId) &&
        item.props.chapterId === chapter.props.chapterId,
    )

    if (index === -1) {
      this.items.push(chapter)
      return { chapter, wasCreated: true }
    }

    const replaced = MarketResearchChapter.reference(this.items[index].id, chapter.props)
    this.items[index] = replaced

    return { chapter: replaced, wasCreated: false }
  }

  async listByProject(projectId: ID): Promise<MarketResearchChapter[]> {
    return this.items.filter((item) => item.props.projectId.isEqual(projectId))
  }
}
