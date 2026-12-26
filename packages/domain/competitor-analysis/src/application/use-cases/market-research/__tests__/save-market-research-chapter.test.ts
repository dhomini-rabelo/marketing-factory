import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { MarketResearchChaptersMissingError } from '@domain/competitor-analysis/application/errors/market-research-chapters-missing-error'
import { MarketResearchHomeMarketMismatchError } from '@domain/competitor-analysis/application/errors/market-research-home-market-mismatch-error'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import {
  BAKERY_COMPETITORS,
  makeMarketResearchChapters,
  portugal,
} from '@domain/competitor-analysis/application/__tests__/factories/market-research'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryMarketResearchRepository } from '@domain/competitor-analysis/application/__tests__/repositories/market-research'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { SaveMarketResearchChapterUseCase } from '@domain/competitor-analysis/application/use-cases/market-research/save-market-research-chapter'
import type { MarketChapterId } from '@domain/competitor-analysis/enterprise/entities/market-research'
import { Project } from '@domain/projects'

describe('SaveMarketResearchChapterUseCase', () => {
  const chapters = makeMarketResearchChapters()
  let marketResearchRepository: InMemoryMarketResearchRepository
  let project: Project
  let sut: SaveMarketResearchChapterUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const competitorRepository = new InMemoryCompetitorRepository()
    marketResearchRepository = new InMemoryMarketResearchRepository()
    project = makeProject()
    projectRepository.items.push(project)
    competitorRepository.items.push(
      ...BAKERY_COMPETITORS.map((name) => makeCompetitor({ name, projectId: project.id })),
    )
    sut = new SaveMarketResearchChapterUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      marketResearch: marketResearchRepository,
    })
  })

  function save(chapterId: MarketChapterId, overrides: Partial<Parameters<typeof sut.execute>[0]> = {}) {
    return sut.execute({
      projectId: project.id.toValue(),
      chapterId,
      researchedAt: '2026-12-20',
      homeMarket: portugal,
      data: chapters[chapterId],
      ...overrides,
    })
  }

  it('creates a chapter and then replaces it keeping the id', async () => {
    const first = await save('market')
    const second = await save('market', { researchedAt: '2026-12-22' })

    expect(first.wasCreated).toBe(true)
    expect(second.wasCreated).toBe(false)
    expect(second.chapter.id.isEqual(first.chapter.id)).toBe(true)
    expect(second.chapter.props.researchedAt).toBe('2026-12-22')
    expect(marketResearchRepository.items).toHaveLength(1)
  })

  it('saves the summary after the other three chapters', async () => {
    await save('market')
    await save('customers')
    await save('competitors')

    const result = await save('summary')

    expect(result.wasCreated).toBe(true)
    expect(marketResearchRepository.items).toHaveLength(4)
  })

  it('refuses the summary and names the missing chapters', async () => {
    await save('market')

    const saving = save('summary')

    await expect(saving).rejects.toBeInstanceOf(MarketResearchChaptersMissingError)
    await expect(saving).rejects.toMatchObject({ missingChapters: ['customers', 'competitors'] })
  })

  it('refuses a home market that differs from the saved chapters', async () => {
    await save('market')

    const saving = save('customers', { homeMarket: { ...portugal, currency: 'BRL' } })

    await expect(saving).rejects.toBeInstanceOf(MarketResearchHomeMarketMismatchError)
    await expect(saving).rejects.toMatchObject({ savedHomeMarket: portugal })
    expect(marketResearchRepository.items).toHaveLength(1)
  })

  it('corrects the home market of the only saved chapter', async () => {
    await save('market', { homeMarket: { ...portugal, currency: 'BRL' } })

    const result = await save('market')

    expect(result.wasCreated).toBe(false)
    expect(result.chapter.props.homeMarket).toEqual(portugal)
    expect(marketResearchRepository.items).toHaveLength(1)
  })

  it('refuses a replacement whose home market differs from the other chapters', async () => {
    await save('market')
    await save('customers')

    const saving = save('customers', { homeMarket: { ...portugal, currency: 'BRL' } })

    await expect(saving).rejects.toMatchObject({ savedHomeMarket: portugal })
    expect(marketResearchRepository.items.map(({ props }) => props.homeMarket)).toEqual([portugal, portugal])
  })

  it('refuses a brand outside the project competitors and names it', async () => {
    const data = structuredClone(chapters.competitors)
    data.homePresence[0].brand = 'Pão Desconhecido'

    await expect(save('competitors', { data })).rejects.toMatchObject({
      response: {
        code: 'COMPETITOR_NOT_FOUND',
        variables: ['Pão Desconhecido', BAKERY_COMPETITORS.join(', ')],
      },
    })
    expect(marketResearchRepository.items).toHaveLength(0)
  })

  it('matches brands ignoring case and surrounding spaces', async () => {
    const data = structuredClone(chapters.competitors)
    data.profiles[0].brand = ' padaria ribeiro '

    await expect(save('competitors', { data })).resolves.toMatchObject({ wasCreated: true })
  })

  it('refuses a project that does not exist', async () => {
    await expect(save('market', { projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
