import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  InstagramAccountType,
  InstagramCollection,
  InstagramCreator,
  InstagramCreatorArea,
  InstagramCreatorConnectionKind,
  InstagramCreatorFoundThroughKind,
  InstagramLanguage,
  InstagramOpenedBy,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteInstagramCreatorRepository } from '@infra/db/repos/instagram-creator/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

describe('SqliteInstagramCreatorRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramCreatorRepository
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

  const buildCreator = (overrides: Partial<InstagramCreator> = {}): InstagramCreator => ({
    collectionId: collection.id,
    handle: 'mpaige13',
    language: InstagramLanguage.PORTUGUESE,
    readAt: new Date('2026-12-26T11:00:00.000Z'),
    accountType: InstagramAccountType.CREATOR,
    area: InstagramCreatorArea.SALES,
    areaDetail: 'sales coaching',
    audience: 'account executives',
    profileUnavailable: false,
    followers: {
      value: 56700,
      asPublished: '56,7 mil',
      readAt: new Date('2026-12-25T09:00:00.000Z'),
      sourceUrl: 'https://example.com/top-creators',
      dateOnSource: '2026-11',
      isInstagramOnly: true,
    },
    foundThrough: [
      {
        kind: InstagramCreatorFoundThroughKind.HASHTAG,
        source: 'ainotetaker',
        url: null,
        foundAt: new Date('2026-12-24T10:00:00.000Z'),
      },
      {
        kind: InstagramCreatorFoundThroughKind.EXTERNAL_LIST,
        source: 'Top sales creators',
        url: 'https://example.com/top-creators',
        foundAt: new Date('2026-12-25T09:00:00.000Z'),
      },
    ],
    connections: [
      {
        kind: InstagramCreatorConnectionKind.PAID_PARTNERSHIP,
        brand: 'fathom',
        url: 'https://www.instagram.com/p/DgFw8w-xrJD/',
        readAt: new Date('2026-12-26T11:00:00.000Z'),
      },
    ],
    hasPartnershipNotice: true,
    notMeasured: {},
    ...overrides,
  })

  const buildUnmeasuredCreator = (handle: string): InstagramCreator =>
    buildCreator({
      handle,
      accountType: null,
      area: null,
      areaDetail: null,
      audience: null,
      profileUnavailable: null,
      followers: null,
      connections: null,
      hasPartnershipNotice: null,
      notMeasured: { followers: 'profile closed', connections: 'profile closed' },
    })

  beforeEach(async () => {
    temp = createTempDatabase()
    sut = new SqliteInstagramCreatorRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads back a saved creator with every field and date', async () => {
    const creator = buildCreator()

    await sut.save(creator)

    expect(await sut.find(creator)).toEqual(creator)
  })

  it('reads back a creator with nothing measured and the reasons', async () => {
    const creator = buildUnmeasuredCreator('closed.profile')

    await sut.save(creator)

    expect(await sut.find(creator)).toEqual(creator)
  })

  it('keeps an empty list of connections apart from an unmeasured one', async () => {
    const creator = buildCreator({ connections: [] })

    await sut.save(creator)

    expect((await sut.find(creator))?.connections).toEqual([])
  })

  it('finds nothing for a handle that was not saved in the collection', async () => {
    await sut.save(buildCreator())

    expect(await sut.find({ collectionId: collection.id, handle: 'unknown' })).toBeNull()
    expect(await sut.find({ collectionId: createID(), handle: 'mpaige13' })).toBeNull()
  })

  it('replaces a saved creator and keeps its place in the list', async () => {
    const second = buildUnmeasuredCreator('second')
    await sut.save(buildCreator())
    await sut.save(second)
    const changed = buildCreator({ language: InstagramLanguage.ENGLISH, audience: 'recruiters' })

    await sut.save(changed)

    expect(await sut.list(collection.id)).toEqual([changed, second])
  })

  it('lists only the creators of the collection', async () => {
    const creator = buildCreator()
    await sut.save(creator)
    collection = await createCollection()
    const other = buildCreator()
    await sut.save(other)

    expect(await sut.list(creator.collectionId)).toEqual([creator])
    expect(await sut.list(other.collectionId)).toEqual([other])
  })

  it('opens a database that existed without the creator table and saves in it', async () => {
    temp.database.exec('DROP TABLE instagram_creators')
    const creator = buildCreator()

    const reopened = new SqliteInstagramCreatorRepository(temp.reopen())
    await reopened.save(creator)

    expect(await reopened.list(collection.id)).toEqual([creator])
  })
})
