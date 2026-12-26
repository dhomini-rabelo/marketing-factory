import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramCollectionUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/get-instagram-collection'
import { Project } from '@domain/projects'

describe('GetInstagramCollectionUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let project: Project
  let sut: GetInstagramCollectionUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new GetInstagramCollectionUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
    })
  })

  it('shows a new collection as partial with both steps not started', async () => {
    const collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections.push(collection)

    const progress = await sut.execute({
      projectId: project.id.toValue(),
      collectionId: 'latest',
    })

    expect(progress).toEqual({
      collection,
      status: 'partial',
      steps: [
        { step: 1, status: 'not-started', sessions: 0, missing: [] },
        { step: 2, status: 'not-started', sessions: 0, missing: [] },
      ],
      pages: {
        grok: { used: 0, limit: 120 },
        claudeInstagram: { used: 0, limit: 500 },
        external: { used: 0, limit: 100 },
      },
      posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
    })
  })

  it('refuses a project without collections', async () => {
    const attempt = sut.execute({ projectId: project.id.toValue(), collectionId: 'latest' })

    await expect(attempt).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' },
    })
  })
})
