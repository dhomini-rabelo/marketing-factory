import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeYoutubeCollection } from '@domain/competitor-analysis/application/__tests__/factories/youtube-collection'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryYoutubeCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/youtube-collection'
import { GetYoutubeCollectionUseCase } from '@domain/competitor-analysis/application/use-cases/youtube-research/get-youtube-collection'
import { YoutubeCollection } from '@domain/competitor-analysis/enterprise/entities/youtube-collection'
import { Project } from '@domain/projects'

describe('GetYoutubeCollectionUseCase', () => {
  let youtubeCollectionRepository: InMemoryYoutubeCollectionRepository
  let project: Project
  let sut: GetYoutubeCollectionUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    youtubeCollectionRepository = new InMemoryYoutubeCollectionRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new GetYoutubeCollectionUseCase({
      project: projectRepository,
      youtubeCollection: youtubeCollectionRepository,
    })
  })

  it('gives the recorded collection', async () => {
    const document = makeYoutubeCollection({ status: 'blocked', stopReason: 'HTTP Error 429' })
    await youtubeCollectionRepository.replaceForProject(
      YoutubeCollection.create({ projectId: project.id, document }),
    )

    const result = await sut.execute({ projectId: project.id.toValue() })

    expect(result.props.document).toEqual(document)
  })

  it('refuses a project without a recorded collection', async () => {
    await expect(sut.execute({ projectId: project.id.toValue() })).rejects.toMatchObject({
      response: { code: 'YOUTUBE_COLLECTION_NOT_FOUND' },
    })
  })

  it('refuses a project that does not exist', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
