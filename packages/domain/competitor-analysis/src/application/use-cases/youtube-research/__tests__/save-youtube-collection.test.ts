import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeYoutubeCollection } from '@domain/competitor-analysis/application/__tests__/factories/youtube-collection'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryYoutubeCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/youtube-collection'
import { SaveYoutubeCollectionUseCase } from '@domain/competitor-analysis/application/use-cases/youtube-research/save-youtube-collection'
import { Project } from '@domain/projects'

describe('SaveYoutubeCollectionUseCase', () => {
  let youtubeCollectionRepository: InMemoryYoutubeCollectionRepository
  let project: Project
  let sut: SaveYoutubeCollectionUseCase

  beforeEach(async () => {
    const projectRepository = new InMemoryProjectRepository()
    const competitorRepository = new InMemoryCompetitorRepository()
    youtubeCollectionRepository = new InMemoryYoutubeCollectionRepository()
    project = makeProject()
    projectRepository.items.push(project)
    await competitorRepository.replaceList({
      projectId: project.id,
      competitors: ['Pão Trigal', 'Forno da Vila'].map((name) =>
        makeCompetitor({ name, projectId: project.id }),
      ),
    })
    sut = new SaveYoutubeCollectionUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      youtubeCollection: youtubeCollectionRepository,
    })
  })

  it('records the collection of a project', async () => {
    const document = makeYoutubeCollection()

    const result = await sut.execute({ projectId: project.id.toValue(), document })

    expect(result.wasCreated).toBe(true)
    expect(result.collection.props.document).toEqual(document)
  })

  it('keeps one collection per project, the last one sent', async () => {
    await sut.execute({ projectId: project.id.toValue(), document: makeYoutubeCollection() })
    const latest = makeYoutubeCollection({ status: 'partial', stopReason: 'faltam 2 buscas' })

    const result = await sut.execute({ projectId: project.id.toValue(), document: latest })

    expect(result.wasCreated).toBe(false)
    expect(youtubeCollectionRepository.items.map((item) => item.props.document)).toEqual([latest])
  })

  it('refuses a competitor that is not in the project list and keeps what was recorded', async () => {
    const document = makeYoutubeCollection({
      competitors: [{ name: 'Moinho Novo', channelUrl: null, videos: 1 }],
    })

    await expect(sut.execute({ projectId: project.id.toValue(), document })).rejects.toMatchObject({
      response: { code: 'COMPETITOR_NOT_FOUND', variables: ['Moinho Novo', 'Pão Trigal, Forno da Vila'] },
    })
    expect(youtubeCollectionRepository.items).toEqual([])
  })

  it('refuses a project that does not exist', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), document: makeYoutubeCollection() }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
