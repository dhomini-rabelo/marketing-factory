import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import { YoutubeResearch, YoutubeResearchDocument } from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'
import { SqliteYoutubeResearchRepository } from '@infra/db/repos/youtube-research/repo'

function buildResearch(projectId: ID, collectedAt: string): YoutubeResearch {
  const document = {
    collectedAt,
    suggestions: [{ term: 'ata de reunião', language: 'pt', items: ['ata de reunião modelo'] }],
  } as unknown as YoutubeResearchDocument

  return YoutubeResearch.create({ projectId, document })
}

describe('SqliteYoutubeResearchRepository', () => {
  let temporary: TempDatabase
  let repository: SqliteYoutubeResearchRepository
  let project: Project

  beforeEach(async () => {
    temporary = createTempDatabase()
    repository = new SqliteYoutubeResearchRepository(temporary.database)
    project = Project.create({
      name: 'Demo',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Projeto de demonstração',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temporary.database).create(project)
  })

  afterEach(() => {
    temporary.dispose()
  })

  it('returns null for a project without research', async () => {
    await expect(repository.findByProject(project.id)).resolves.toBeNull()
  })

  it('keeps the document after the database is reopened', async () => {
    const research = buildResearch(project.id, '2026-12-24')

    const result = await repository.replaceForProject(research)
    const reopened = new SqliteYoutubeResearchRepository(temporary.reopen())
    const found = await reopened.findByProject(project.id)

    expect(result.wasCreated).toBe(true)
    expect(found?.props.document).toEqual(research.props.document)
  })

  it('replaces the whole document and keeps the id', async () => {
    const first = buildResearch(project.id, '2026-12-24')
    await repository.replaceForProject(first)

    const result = await repository.replaceForProject(buildResearch(project.id, '2026-12-30'))
    const found = await repository.findByProject(project.id)

    expect(result.wasCreated).toBe(false)
    expect(result.research.id.toValue()).toBe(first.id.toValue())
    expect(found?.props.document.collectedAt).toBe('2026-12-30')
  })
})
