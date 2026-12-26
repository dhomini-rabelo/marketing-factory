import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { ListInstagramCollectionsUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-collections'
import { InstagramCollectionStatus } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

describe('ListInstagramCollectionsUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let project: Project
  let sut: ListInstagramCollectionsUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new ListInstagramCollectionsUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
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

  it('lists nothing before the first collection', async () => {
    const { collections } = await sut.execute({ projectId: project.id.toValue() })

    expect(collections).toEqual([])
  })

  it('refuses an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toThrow()
  })
})
