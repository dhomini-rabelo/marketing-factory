import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  HomeMarket,
  MarketChapterId,
  MarketResearchChapter,
} from '@domain/competitor-analysis/enterprise/entities/market-research'

interface Payload {
  projectId: string
}

type Response = {
  homeMarket: HomeMarket
  chapters: Record<MarketChapterId, MarketResearchChapter | null>
}

export class GetMarketResearchUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'marketResearch'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const savedChapters = await this.repos.marketResearch.listByProject(projectId)

    if (savedChapters.length === 0) {
      throw new DomainError({ code: 'MARKET_RESEARCH_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
    }

    const find = (chapterId: MarketChapterId) =>
      savedChapters.find((chapter) => chapter.props.chapterId === chapterId) ?? null

    return {
      homeMarket: savedChapters[0].props.homeMarket,
      chapters: {
        summary: find('summary'),
        market: find('market'),
        customers: find('customers'),
        competitors: find('competitors'),
      },
    }
  }
}
