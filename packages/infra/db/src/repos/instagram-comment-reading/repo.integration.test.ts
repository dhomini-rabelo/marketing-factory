import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  InstagramCollection,
  InstagramCommentKind,
  InstagramCommentReading,
  InstagramOpenedBy,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteInstagramCommentReadingRepository } from '@infra/db/repos/instagram-comment-reading/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

const CODE = 'DSaBcDeFgHi'

describe('SqliteInstagramCommentReadingRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramCommentReadingRepository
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

  const buildReading = (
    overrides: Partial<InstagramCommentReading> = {},
  ): InstagramCommentReading => ({
    collectionId: collection.id,
    code: CODE,
    readAt: new Date('2026-12-26T11:00:00.000Z'),
    comments: [
      {
        number: 1,
        text: 'Which tool records the call?',
        kind: InstagramCommentKind.QUESTION,
        subject: 'recording',
        toolMentioned: 'Fathom',
      },
      {
        number: 2,
        text: 'So good',
        kind: InstagramCommentKind.PRAISE,
        subject: null,
        toolMentioned: null,
      },
    ],
    notMeasured: {},
    ...overrides,
  })

  beforeEach(async () => {
    temp = createTempDatabase()
    sut = new SqliteInstagramCommentReadingRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads back a saved reading with every field of every comment', async () => {
    const reading = buildReading()

    await sut.save(reading)

    expect(await sut.find(reading)).toEqual(reading)
  })

  it('reads back comments that were not measured with their reason', async () => {
    const reading = buildReading({ comments: null, notMeasured: { comments: 'closed' } })

    await sut.save(reading)

    expect(await sut.find(reading)).toEqual(reading)
  })

  it('reads back a reading with no comments', async () => {
    const reading = buildReading({ comments: [] })

    await sut.save(reading)

    expect(await sut.find(reading)).toEqual(reading)
  })

  it('finds nothing for a post without a reading in the collection', async () => {
    await sut.save(buildReading())

    expect(await sut.find({ collectionId: collection.id, code: 'other' })).toBeNull()
    expect(await sut.find({ collectionId: createID(), code: CODE })).toBeNull()
  })

  it('replaces a saved reading and keeps its place in the list', async () => {
    const second = buildReading({ code: 'second' })
    await sut.save(buildReading())
    await sut.save(second)
    const changed = buildReading({ comments: [] })

    await sut.save(changed)

    expect(await sut.list(collection.id)).toEqual([changed, second])
  })

  it('lists only the readings of the collection', async () => {
    const reading = buildReading()
    await sut.save(reading)
    collection = await createCollection()
    const other = buildReading()
    await sut.save(other)

    expect(await sut.list(reading.collectionId)).toEqual([reading])
    expect(await sut.list(other.collectionId)).toEqual([other])
  })

  it('opens a database that existed without the reading table and saves in it', async () => {
    temp.database.exec('DROP TABLE instagram_comment_readings')
    const reading = buildReading()

    const reopened = new SqliteInstagramCommentReadingRepository(temp.reopen())
    await reopened.save(reading)

    expect(await reopened.list(collection.id)).toEqual([reading])
  })
})
