import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramExternalPage } from '@domain/competitor-analysis/application/__tests__/factories/instagram-external-page'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { ListInstagramExternalPagesUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-external-pages'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

describe('ListInstagramExternalPagesUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let pageRepository: InMemoryInstagramExternalPageRepository
  let project: Project
  let collection: InstagramCollection
  let sut: ListInstagramExternalPagesUseCase

  const list = (projectId = project.id.toValue()) =>
    sut.execute({ projectId, collectionId: collection.id.toValue() })

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    pageRepository = new InMemoryInstagramExternalPageRepository()
    project = makeProject()
    projectRepository.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections = [collection]
    sut = new ListInstagramExternalPagesUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramExternalPage: pageRepository,
    })
  })

  it('lists the pages of the collection in the order they were saved', async () => {
    const first = makeInstagramExternalPage({ collectionId: collection.id })
    const second = makeInstagramExternalPage({ collectionId: collection.id })
    pageRepository.pages = [first, makeInstagramExternalPage(), second]

    expect(await list()).toEqual({ pages: [first, second] })
  })

  it('returns no pages for a collection without them', async () => {
    expect(await list()).toEqual({ pages: [] })
  })

  it('refuses the collection of another project', async () => {
    const otherProject = makeProject()
    projectRepository.items.push(otherProject)

    await expect(list(otherProject.id.toValue())).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' },
    })
  })

  it('refuses an unknown project', async () => {
    await expect(list(createID().toValue())).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
