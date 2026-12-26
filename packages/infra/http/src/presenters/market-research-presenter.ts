import type {
  HomeMarket,
  MarketChapterId,
  MarketResearchChapter,
  MarketResearchChapters,
} from '@domain/competitor-analysis'

export type MarketResearchChapterHttp<Id extends MarketChapterId = MarketChapterId> = {
  researchedAt: string
  savedAt: string
  data: MarketResearchChapters[Id]
}

export type MarketResearchHttp = {
  projectId: string
  homeMarket: HomeMarket
  chapters: { [Id in MarketChapterId]: MarketResearchChapterHttp<Id> | null }
}

export type SavedMarketResearchChapterHttp = {
  projectId: string
  chapterId: MarketChapterId
  researchedAt: string
  savedAt: string
  homeMarket: HomeMarket
}

export class MarketResearchPresenter {
  static toHttp(input: {
    projectId: string
    homeMarket: HomeMarket
    chapters: Record<MarketChapterId, MarketResearchChapter | null>
  }): MarketResearchHttp {
    return {
      projectId: input.projectId,
      homeMarket: input.homeMarket,
      chapters: {
        summary: this.toChapterHttp<'summary'>(input.chapters.summary),
        market: this.toChapterHttp<'market'>(input.chapters.market),
        customers: this.toChapterHttp<'customers'>(input.chapters.customers),
        competitors: this.toChapterHttp<'competitors'>(input.chapters.competitors),
      },
    }
  }

  static toSavedHttp(chapter: MarketResearchChapter): SavedMarketResearchChapterHttp {
    return {
      projectId: chapter.props.projectId.toValue(),
      chapterId: chapter.props.chapterId,
      researchedAt: chapter.props.researchedAt,
      savedAt: chapter.props.savedAt.toISOString(),
      homeMarket: chapter.props.homeMarket,
    }
  }

  private static toChapterHttp<Id extends MarketChapterId>(
    chapter: MarketResearchChapter | null,
  ): MarketResearchChapterHttp<Id> | null {
    if (!chapter) return null

    return {
      researchedAt: chapter.props.researchedAt,
      savedAt: chapter.props.savedAt.toISOString(),
      data: chapter.props.data as MarketResearchChapters[Id],
    }
  }
}
