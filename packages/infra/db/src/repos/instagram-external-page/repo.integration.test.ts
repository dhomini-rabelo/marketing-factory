import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  InstagramCollection,
  InstagramExternalExcerptKind,
  InstagramExternalMarket,
  InstagramExternalPage,
  InstagramExternalPageKind,
  InstagramOpenedBy,
  InstagramSheetField,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteInstagramExternalPageRepository } from '@infra/db/repos/instagram-external-page/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

const PAGE_URL = 'https://example.com/study'

describe('SqliteInstagramExternalPageRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramExternalPageRepository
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

  const buildPage = (overrides: Partial<InstagramExternalPage> = {}): InstagramExternalPage => ({
    collectionId: collection.id,
    url: PAGE_URL,
    readAt: new Date('2026-12-26T11:00:00.000Z'),
    kind: InstagramExternalPageKind.STUDY,
    publisher: 'Example Research',
    unavailableReason: null,
    facts: [
      {
        id: 'study-reach',
        statement: 'Short videos reach more people',
        excerpt: 'Reels reached twice as many accounts',
        excerptKind: InstagramExternalExcerptKind.QUOTE,
        figure: '2x',
        sample: '1,000 accounts',
        publishedAt: '06/2026',
        market: InstagramExternalMarket.BOTH,
        isSelfDeclared: false,
        questionIds: ['4.2', '5.3'],
        brand: { competitorId: 'fathom', fields: [InstagramSheetField.PRICE] },
        subject: null,
        subjectMentions: null,
      },
      {
        id: 'study-price',
        statement: 'No price is published',
        excerpt: 'Contact sales',
        excerptKind: InstagramExternalExcerptKind.PARAPHRASE,
        figure: null,
        sample: null,
        publishedAt: null,
        market: null,
        isSelfDeclared: null,
        questionIds: [],
        brand: null,
        subject: null,
        subjectMentions: null,
      },
    ],
    notMeasured: { 'facts.study-price.market': 'not said' },
    ...overrides,
  })

  beforeEach(async () => {
    temp = createTempDatabase()
    sut = new SqliteInstagramExternalPageRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads back a saved page with every field, fact and reason', async () => {
    const page = buildPage()

    await sut.save(page)

    expect(await sut.find(page)).toEqual(page)
  })

  it('reads a fact saved before the brand existed as without brand', async () => {
    const facts = buildPage().facts.map((fact) => ({ ...fact, brand: undefined }))
    await sut.save(buildPage({ facts: facts as unknown as InstagramExternalPage['facts'] }))

    const page = await sut.find(buildPage())

    expect(page?.facts.map((fact) => fact.brand)).toEqual([null, null])
  })

  it('reads a fact saved before the subject existed as without subject and mentions', async () => {
    const facts = buildPage().facts.map((fact) => ({
      ...fact,
      subject: undefined,
      subjectMentions: undefined,
    }))
    await sut.save(buildPage({ facts: facts as unknown as InstagramExternalPage['facts'] }))

    const page = await sut.find(buildPage())

    expect(page?.facts.map((fact) => [fact.subject, fact.subjectMentions])).toEqual([
      [null, null],
      [null, null],
    ])
  })

  it('reads back a page that did not open', async () => {
    const page = buildPage({
      publisher: null,
      unavailableReason: 'paywall',
      facts: [],
      notMeasured: {},
    })

    await sut.save(page)

    expect(await sut.find(page)).toEqual(page)
  })

  it('finds nothing for an address that was not saved in the collection', async () => {
    await sut.save(buildPage())

    expect(
      await sut.find({ collectionId: collection.id, url: 'https://example.com/other' }),
    ).toBeNull()
    expect(await sut.find({ collectionId: createID(), url: PAGE_URL })).toBeNull()
  })

  it('replaces a saved page and keeps its place in the list', async () => {
    const second = buildPage({ url: 'https://example.com/second', facts: [], notMeasured: {} })
    await sut.save(buildPage())
    await sut.save(second)
    const changed = buildPage({ publisher: 'Other Research' })

    await sut.save(changed)

    expect(await sut.list(collection.id)).toEqual([changed, second])
  })

  it('lists only the pages of the collection', async () => {
    const page = buildPage()
    await sut.save(page)
    collection = await createCollection()
    const other = buildPage()
    await sut.save(other)

    expect(await sut.list(page.collectionId)).toEqual([page])
    expect(await sut.list(other.collectionId)).toEqual([other])
  })

  it('opens a database that existed without the page table and saves in it', async () => {
    temp.database.exec('DROP TABLE instagram_external_pages')
    const page = buildPage()

    const reopened = new SqliteInstagramExternalPageRepository(temp.reopen())
    await reopened.save(page)

    expect(await reopened.list(collection.id)).toEqual([page])
  })
})
