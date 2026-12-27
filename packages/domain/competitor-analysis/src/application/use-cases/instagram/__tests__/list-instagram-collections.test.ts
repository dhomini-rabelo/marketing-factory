import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramAnswer } from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramSession } from '@domain/competitor-analysis/application/__tests__/factories/instagram-session'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramAnswerRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-answer'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { ListInstagramCollectionsUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-collections'
import { InstagramCollectionStatus } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis/enterprise/entities/instagram-question'
import { Project } from '@domain/projects'

describe('ListInstagramCollectionsUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let answerRepository: InMemoryInstagramAnswerRepository
  let project: Project
  let sut: ListInstagramCollectionsUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    answerRepository = new InMemoryInstagramAnswerRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new ListInstagramCollectionsUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramAnswer: answerRepository,
    })
  })

  it('lists the collections of the project from the latest to the oldest', async () => {
    const older = makeInstagramCollection({
      projectId: project.id,
      startedAt: new Date('2026-12-20'),
    })
    const newer = makeInstagramCollection({
      projectId: project.id,
      startedAt: new Date('2026-12-30'),
    })
    collectionRepository.collections.push(newer, older, makeInstagramCollection())

    const { collections } = await sut.execute({ projectId: project.id.toValue() })

    expect(collections).toEqual([
      { collection: newer, isLatest: true, status: InstagramCollectionStatus.PARTIAL },
      { collection: older, isLatest: false, status: InstagramCollectionStatus.PARTIAL },
    ])
  })

  it('marks as complete only the collection with both steps done', async () => {
    const older = makeInstagramCollection({
      projectId: project.id,
      startedAt: new Date('2026-12-20'),
    })
    const newer = makeInstagramCollection({
      projectId: project.id,
      startedAt: new Date('2026-12-30'),
    })
    collectionRepository.collections.push(older, newer)
    sessionRepository.sessions.push(
      makeInstagramSession({ collectionId: older.id }),
      makeInstagramSession({ collectionId: older.id, step: 2 }),
    )
    answerRepository.answers.push(
      ...INSTAGRAM_QUESTION_IDS.map((questionId) =>
        makeInstagramAnswer({ collectionId: older.id, questionId }),
      ),
    )

    const { collections } = await sut.execute({ projectId: project.id.toValue() })

    expect(collections.map(({ status }) => status)).toEqual([
      InstagramCollectionStatus.PARTIAL,
      InstagramCollectionStatus.COMPLETE,
    ])
  })

  it('lists nothing before the first collection', async () => {
    const { collections } = await sut.execute({ projectId: project.id.toValue() })

    expect(collections).toEqual([])
  })

  it('refuses an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toThrow()
  })
})
