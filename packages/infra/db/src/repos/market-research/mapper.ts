import { createID } from '@domain/base'
import {
  HomeMarket,
  MarketChapterId,
  MarketResearchChapter,
  MarketResearchChapters,
} from '@domain/competitor-analysis'

export type MarketResearchChapterRecord = {
  id: string
  projectId: string
  chapterId: string
  researchedAt: string
  savedAt: string
  homeMarket: string
  data: string
}

export class MarketResearchChapterMapper {
  static toPersistence(chapter: MarketResearchChapter): MarketResearchChapterRecord {
    const { props } = chapter

    return {
      id: chapter.id.toValue(),
      projectId: props.projectId.toValue(),
      chapterId: props.chapterId,
      researchedAt: props.researchedAt,
      savedAt: props.savedAt.toISOString(),
      homeMarket: JSON.stringify(props.homeMarket),
      data: JSON.stringify(props.data),
    }
  }

  static toDomain(record: MarketResearchChapterRecord): MarketResearchChapter {
    return MarketResearchChapter.reference(createID(record.id), {
      projectId: createID(record.projectId),
      chapterId: record.chapterId as MarketChapterId,
      researchedAt: record.researchedAt,
      savedAt: new Date(record.savedAt),
      homeMarket: JSON.parse(record.homeMarket) as HomeMarket,
      data: JSON.parse(record.data) as MarketResearchChapters[MarketChapterId],
    })
  }
}
