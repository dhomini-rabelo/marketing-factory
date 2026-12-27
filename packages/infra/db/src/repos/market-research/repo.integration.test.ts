import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import { MarketChapterId, MarketResearchChapter } from '@domain/competitor-analysis'
import {
  makeMarketResearchChapters,
  portugal,
} from '@domain/competitor-analysis/application/__tests__/factories/market-research'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteMarketResearchRepository } from '@infra/db/repos/market-research/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

function buildChapter(projectId: ID, chapterId: MarketChapterId, researchedAt = '2026-12-20') {
  return MarketResearchChapter.create({
    projectId,
    chapterId,
    researchedAt,
    savedAt: new Date('2026-12-21T10:00:00.000Z'),
    homeMarket: portugal,
    data: makeMarketResearchChapters()[chapterId],
  })
}

describe('SqliteMarketResearchRepository', () => {
  let temporary: TempDatabase
  let repository: SqliteMarketResearchRepository
  let project: Project

  beforeEach(async () => {
    temporary = createTempDatabase()
    repository = new SqliteMarketResearchRepository(temporary.database)
    project = Project.create({
      name: 'Padaria',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Padaria de bairro em Portugal',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temporary.database).create(project)
  })

  afterEach(() => {
    temporary.dispose()
  })

  it('returns an empty list for a project without research', async () => {
    await expect(repository.listByProject(project.id)).resolves.toEqual([])
  })

  it('keeps each chapter after the database is reopened', async () => {
    const chapter = buildChapter(project.id, 'competitors')

    await repository.replaceForChapter(chapter)
    await repository.replaceForChapter(buildChapter(project.id, 'market'))
    const listed = await new SqliteMarketResearchRepository(temporary.reopen()).listByProject(project.id)

    expect(listed.map((item) => item.props.chapterId)).toEqual(['competitors', 'market'])
    expect(listed[0].props).toEqual(chapter.props)
  })

  it('replaces one chapter and keeps its id', async () => {
    const first = buildChapter(project.id, 'market')
    await repository.replaceForChapter(first)

    const result = await repository.replaceForChapter(buildChapter(project.id, 'market', '2026-12-25'))

    expect(result.wasCreated).toBe(false)
    expect(result.chapter.id.toValue()).toBe(first.id.toValue())
    expect(result.chapter.props.researchedAt).toBe('2026-12-25')
    await expect(repository.listByProject(project.id)).resolves.toHaveLength(1)
  })
})
