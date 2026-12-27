import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  InstagramAnswer,
  InstagramAnswerState,
  InstagramCertaintyLevel,
  InstagramCollection,
  InstagramExternalMarket,
  InstagramOpenedBy,
} from '@domain/competitor-analysis'
import { Project, ProjectPhase, ProjectPlatform } from '@domain/projects'
import { createTempDatabase, TempDatabase } from '@infra/db/__tests__/temp-database'
import { SqliteInstagramAnswerRepository } from '@infra/db/repos/instagram-answer/repo'
import { SqliteInstagramCollectionRepository } from '@infra/db/repos/instagram-collection/repo'
import { SqliteProjectRepository } from '@infra/db/repos/project/repo'

describe('SqliteInstagramAnswerRepository', () => {
  let temp: TempDatabase
  let sut: SqliteInstagramAnswerRepository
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

  const buildAnswer = (overrides: Partial<InstagramAnswer> = {}): InstagramAnswer => ({
    collectionId: collection.id,
    questionId: '1.1',
    updatedAt: new Date('2026-12-27T11:00:00.000Z'),
    state: InstagramAnswerState.PARTIAL,
    answers: [{ market: InstagramExternalMarket.BRAZIL, text: '1 de 2 videos ensina' }],
    shortAnswer: 'Ensinar',
    certainty: { level: InstagramCertaintyLevel.MEDIUM, reason: 'two owners' },
    sources: {
      posts: ['ABC'],
      facts: ['study-reach'],
      creators: ['creator'],
      profiles: ['brand'],
      comments: [{ postCode: 'ABC', number: 2 }],
    },
    counts: [{ id: 'teach', group: ['ABC'], total: ['ABC', 'DEF'] }],
    patterns: [{ title: 'Teach', detail: null, postCodes: ['ABC'], countId: 'teach' }],
    visuals: [
      {
        kind: 'table',
        title: 'Table',
        note: null,
        columns: [{ label: 'Video', width: null }],
        rows: [{ id: 'row', cells: ['Video'], source: { post: 'ABC' } }],
      },
      { kind: 'videos', title: 'Videos', note: 'Note', postCodes: ['ABC'] },
    ],
    unanswered: [{ item: 'Reach', reason: 'not published', step: null }],
    ...overrides,
  })

  beforeEach(async () => {
    temp = createTempDatabase()
    sut = new SqliteInstagramAnswerRepository(temp.database)
    collection = await createCollection()
  })

  afterEach(() => {
    temp.dispose()
  })

  it('reads back a saved answer with every field', async () => {
    const answer = buildAnswer()

    await sut.save(answer)

    expect(await sut.find(answer)).toEqual(answer)
  })

  it('reads back an unanswered question without certainty', async () => {
    const answer = buildAnswer({
      state: InstagramAnswerState.UNANSWERED,
      answers: [],
      shortAnswer: null,
      certainty: null,
    })

    await sut.save(answer)

    expect(await sut.find(answer)).toEqual(answer)
  })

  it('finds nothing for a question that was not saved in the collection', async () => {
    await sut.save(buildAnswer())

    expect(await sut.find({ collectionId: collection.id, questionId: '1.2' })).toBeNull()
    expect(await sut.find({ collectionId: createID(), questionId: '1.1' })).toBeNull()
  })

  it('replaces a saved answer and keeps its place in the list', async () => {
    const second = buildAnswer({ questionId: '1.2' })
    await sut.save(buildAnswer())
    await sut.save(second)
    const changed = buildAnswer({ patterns: [], visuals: [] })

    await sut.save(changed)

    expect(await sut.list(collection.id)).toEqual([changed, second])
  })

  it('lists only the answers of the collection', async () => {
    const answer = buildAnswer()
    await sut.save(answer)
    collection = await createCollection()
    const other = buildAnswer()
    await sut.save(other)

    expect(await sut.list(answer.collectionId)).toEqual([answer])
    expect(await sut.list(other.collectionId)).toEqual([other])
  })

  it('opens a database that existed without the answer table and saves in it', async () => {
    temp.database.exec('DROP TABLE instagram_answers')
    const answer = buildAnswer()

    const reopened = new SqliteInstagramAnswerRepository(temp.reopen())
    await reopened.save(answer)

    expect(await reopened.list(collection.id)).toEqual([answer])
  })
})
