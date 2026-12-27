import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  makeMarketResearchChapters,
  portugal,
} from '@domain/competitor-analysis/application/__tests__/factories/market-research'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryMarketResearchRepository } from '@domain/competitor-analysis/application/__tests__/repositories/market-research'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetMarketResearchUseCase } from '@domain/competitor-analysis/application/use-cases/market-research/get-market-research'
import {
  MARKET_CHAPTER_IDS,
  MarketChapterId,
  MarketResearchChapter,
} from '@domain/competitor-analysis/enterprise/entities/market-research'
import { Project } from '@domain/projects'

describe('GetMarketResearchUseCase', () => {
  let marketResearchRepository: InMemoryMarketResearchRepository
  let project: Project
  let sut: GetMarketResearchUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    marketResearchRepository = new InMemoryMarketResearchRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new GetMarketResearchUseCase({
      project: projectRepository,
      marketResearch: marketResearchRepository,
    })
  })

  function store(chapterId: MarketChapterId) {
    return marketResearchRepository.replaceForChapter(
      MarketResearchChapter.create({
        projectId: project.id,
        chapterId,
        researchedAt: '2026-12-20',
        savedAt: new Date(),
        homeMarket: portugal,
        data: makeMarketResearchChapters()[chapterId],
      }),
    )
  }

  it('refuses a project without any chapter', async () => {
    await expect(sut.execute({ projectId: project.id.toValue() })).rejects.toMatchObject({
      response: { code: 'MARKET_RESEARCH_NOT_FOUND' },
    })
  })

  it('gives null for the chapters not saved yet', async () => {
    await store('customers')

    const result = await sut.execute({ projectId: project.id.toValue() })

    expect(result.homeMarket).toEqual(portugal)
    expect(result.chapters.customers?.props.chapterId).toBe('customers')
    expect([result.chapters.summary, result.chapters.market, result.chapters.competitors]).toEqual([
      null,
      null,
      null,
    ])
  })

  it('gives the four chapters of a complete research', async () => {
    for (const chapterId of MARKET_CHAPTER_IDS) await store(chapterId)

    const result = await sut.execute({ projectId: project.id.toValue() })

    expect(MARKET_CHAPTER_IDS.map((id) => result.chapters[id]?.props.chapterId)).toEqual([...MARKET_CHAPTER_IDS])
  })

  it('refuses a project that does not exist', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
