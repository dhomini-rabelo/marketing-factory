import { DangerErrors, DomainError, ID, UseCase, createID } from '@domain/base'
import { MarketResearchChaptersMissingError } from '@domain/competitor-analysis/application/errors/market-research-chapters-missing-error'
import { MarketResearchHomeMarketMismatchError } from '@domain/competitor-analysis/application/errors/market-research-home-market-mismatch-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  HomeMarket,
  MARKET_CHAPTER_IDS,
  MarketChapterId,
  MarketResearchChapter,
  MarketResearchChapters,
} from '@domain/competitor-analysis/enterprise/entities/market-research'

interface Payload {
  projectId: string
  chapterId: MarketChapterId
  researchedAt: string
  homeMarket: HomeMarket
  data: MarketResearchChapters[MarketChapterId]
}

type Response = { chapter: MarketResearchChapter; wasCreated: boolean }

export class SaveMarketResearchChapterUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'competitor' | 'marketResearch'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const savedChapters = await this.repos.marketResearch.listByProject(projectId)

    this.assertSummaryComesLast(payload.chapterId, savedChapters)
    this.assertSameHomeMarket(payload.chapterId, payload.homeMarket, savedChapters)
    await this.assertKnownBrands(projectId, payload.data)

    return this.repos.marketResearch.replaceForChapter(
      MarketResearchChapter.create({
        projectId,
        chapterId: payload.chapterId,
        researchedAt: payload.researchedAt,
        savedAt: new Date(),
        homeMarket: payload.homeMarket,
        data: payload.data,
      }),
    )
  }

  private assertSummaryComesLast(chapterId: MarketChapterId, savedChapters: MarketResearchChapter[]) {
    if (chapterId !== 'summary') return

    const savedIds = savedChapters.map((chapter) => chapter.props.chapterId)
    const missingChapters = MARKET_CHAPTER_IDS.filter((id) => id !== 'summary' && !savedIds.includes(id))

    if (missingChapters.length > 0) {
      throw new MarketResearchChaptersMissingError(missingChapters)
    }
  }

  private assertSameHomeMarket(
    chapterId: MarketChapterId,
    homeMarket: HomeMarket,
    savedChapters: MarketResearchChapter[],
  ) {
    const otherChapters = savedChapters.filter(({ props }) => props.chapterId !== chapterId)
    const divergent = otherChapters.find(({ props }) => {
      const saved = props.homeMarket

      return (
        saved.name !== homeMarket.name ||
        saved.language !== homeMarket.language ||
        saved.currency !== homeMarket.currency
      )
    })

    if (divergent) {
      throw new MarketResearchHomeMarketMismatchError(divergent.props.homeMarket)
    }
  }

  private async assertKnownBrands(projectId: ID, data: Payload['data']) {
    if (!('homePresence' in data)) return

    const competitors = await this.repos.competitor.listByProject(projectId)
    const knownNames = new Set(competitors.map(({ props }) => normalizeCompetitorName(props.name)))
    const brands = [...data.profiles, ...data.homePresence].map((item) => item.brand)
    const unknownBrands = [...new Set(brands.filter((brand) => !knownNames.has(normalizeCompetitorName(brand))))]

    if (unknownBrands.length > 0) {
      throw new DomainError({
        code: 'COMPETITOR_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
        variables: [unknownBrands.join(', '), competitors.map(({ props }) => props.name).join(', ')],
      })
    }
  }
}
