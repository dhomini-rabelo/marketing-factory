import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID } from '@domain/base'
import { YoutubeCollection, YoutubeCollectionDocument } from '@domain/competitor-analysis'
import { makeYoutubeCollection } from '@domain/competitor-analysis/application/__tests__/factories/youtube-collection'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'
import { SqliteYoutubeCollectionRepository } from '@infra/db/repos/youtube-collection/repo'

function buildCollection(projectId: ID, overrides: Partial<YoutubeCollectionDocument> = {}) {
  return YoutubeCollection.create({ projectId, document: makeYoutubeCollection(overrides) })
}

describe('SqliteYoutubeCollectionRepository', () => {
  let temporary: TempDatabase
  let repository: SqliteYoutubeCollectionRepository
  let project: Project

  beforeEach(async () => {
    temporary = createTempDatabase()
    repository = new SqliteYoutubeCollectionRepository(temporary.database)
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

  it('returns null for a project without a recorded collection', async () => {
    await expect(repository.findByProject(project.id)).resolves.toBeNull()
  })

  it('keeps the collection after the database is reopened', async () => {
    const collection = buildCollection(project.id)

    await repository.replaceForProject(collection)
    const found = await new SqliteYoutubeCollectionRepository(temporary.reopen()).findByProject(project.id)

    expect(found?.props).toEqual(collection.props)
  })

  it('replaces the collection of the project and keeps its id', async () => {
    const first = buildCollection(project.id)
    await repository.replaceForProject(first)

    const result = await repository.replaceForProject(
      buildCollection(project.id, { collectedAt: '2026-12-25' }),
    )

    expect(result.wasCreated).toBe(false)
    expect(result.collection.id.toValue()).toBe(first.id.toValue())
    expect(result.collection.props.document.collectedAt).toBe('2026-12-25')
  })
})
