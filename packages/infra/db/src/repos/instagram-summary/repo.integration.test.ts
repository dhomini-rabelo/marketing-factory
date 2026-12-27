import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  InstagramCollection,
  InstagramOpenedBy,
  InstagramSummary,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteInstagramSummaryRepository } from '@infra/db/repos/instagram-summary/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

describe('SqliteInstagramSummaryRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramSummaryRepository
  let collection: InstagramCollection

  const createCollection = async () => {
    const project = Project.create({
      name: 'Project',
      platform: ProjectPlatform.WEB,
      phase: ProjectPhase.NO_CUSTOMERS,
      description: 'Description',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await new SqliteProjectRepository(temp.database).create(project)

    return new SqliteInstagramCollectionRepository(temp.database).createCollection(
      InstagramCollection.create({
        projectId: project.id,
        startedAt: new Date('2026-12-23'),
        stepOneStartedAt: null,
        openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
        createdAt: new Date('2026-12-23T10:00:00.000Z'),
      }),
    )
  }

  const buildSummary = (overrides: Partial<InstagramSummary> = {}): InstagramSummary => ({
    collectionId: collection.id,
    updatedAt: new Date('2026-12-27T11:00:00.000Z'),
    title: 'What works',
    paragraph: 'Teaching works',
    questionIds: ['1.1', '2.1'],
    findings: [
      {
        title: 'Teach',
        detail: null,
        postCodes: ['ABC'],
        counts: [{ id: 'teach', group: ['ABC'], total: ['ABC', 'DEF'] }],
      },
    ],
    ...overrides,
  })

  beforeEach(async () => {
    temp = createTempDatabase()
    sut = new SqliteInstagramSummaryRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads back a saved summary', async () => {
    const summary = buildSummary()

    await sut.save(summary)

    expect(await sut.find(collection.id)).toEqual(summary)
  })

  it('replaces the whole summary of the collection', async () => {
    await sut.save(buildSummary())
    const changed = buildSummary({ title: 'Other', findings: [] })

    await sut.save(changed)

    expect(await sut.find(collection.id)).toEqual(changed)
  })

  it('finds nothing for a collection without a summary', async () => {
    await sut.save(buildSummary())
    const other = await createCollection()

    expect(await sut.find(other.id)).toBeNull()
  })

  it('opens a database that existed without the summary table and saves in it', async () => {
    temp.database.exec('DROP TABLE instagram_summaries')
    const summary = buildSummary()

    const reopened = new SqliteInstagramSummaryRepository(temp.reopen())
    await reopened.save(summary)

    expect(await reopened.find(collection.id)).toEqual(summary)
  })
})
