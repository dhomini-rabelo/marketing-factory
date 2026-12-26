import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ID, createID } from '@domain/base'
import { InstagramCollection, InstagramOpenedBy } from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

describe('SqliteInstagramCollectionRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramCollectionRepository
  let projectId: ID
  let otherProjectId: ID

  const createProject = async (name: string) => {
    const project = Project.create({
      name,
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Description',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)

    return project.id
  }

  const makeCollection = (startedAt: string, ownerId = projectId) =>
    InstagramCollection.create({
      projectId: ownerId,
      startedAt: new Date(startedAt),
      stepOneStartedAt: null,
      openedBy: InstagramOpenedBy.EXTERNAL_PAGES,
      createdAt: new Date('2026-12-31T10:00:00.000Z'),
    })

  beforeEach(async () => {
    temp = createTempDatabase()
    projectId = await createProject('Project')
    otherProjectId = await createProject('Other')
    sut = new SqliteInstagramCollectionRepository(temp.database)
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads a collection back with every field', async () => {
    const collection = InstagramCollection.create({
      ...makeCollection('2026-12-26').props,
      stepOneStartedAt: new Date('2026-12-27'),
    })
    await sut.createCollection(collection)

    const found = await sut.findCollection({ projectId, collectionId: collection.id })

    expect(found).toEqual(collection)
  })

  it('lists by start date and finds the latest one without an id', async () => {
    const newer = await sut.createCollection(makeCollection('2026-12-30'))
    const older = await sut.createCollection(makeCollection('2026-12-20'))
    await sut.createCollection(makeCollection('2026-12-31', otherProjectId))

    await expect(sut.listCollections(projectId)).resolves.toEqual([older, newer])
    await expect(sut.findCollection({ projectId })).resolves.toEqual(newer)
  })

  it('returns nothing for an unknown id or a collection of another project', async () => {
    const foreign = await sut.createCollection(makeCollection('2026-12-26', otherProjectId))

    await expect(sut.findCollection({ projectId, collectionId: foreign.id })).resolves.toBeNull()
    await expect(sut.findCollection({ projectId, collectionId: createID() })).resolves.toBeNull()
    await expect(sut.findCollection({ projectId })).resolves.toBeNull()
  })
})
