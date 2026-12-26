import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeYoutubeResearchDocument } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research'
import { makeYoutubeResearchChapters } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research-chapters'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryYoutubeResearchRepository } from '@domain/competitor-analysis/application/__tests__/repositories/youtube-research'
import { SaveYoutubeResearchUseCase } from '@domain/competitor-analysis/application/use-cases/youtube-research/save-youtube-research'
import { Project } from '@domain/projects'

describe('SaveYoutubeResearchUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let youtubeResearchRepository: InMemoryYoutubeResearchRepository
  let project: Project
  let sut: SaveYoutubeResearchUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    youtubeResearchRepository = new InMemoryYoutubeResearchRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new SaveYoutubeResearchUseCase({
      project: projectRepository,
      youtubeResearch: youtubeResearchRepository,
    })
  })

  it('stores the first research of a project', async () => {
    const document = makeYoutubeResearchDocument()

    const result = await sut.execute({ projectId: project.id.toValue(), document })

    expect(result.wasCreated).toBe(true)
    expect(result.research.props.document).toEqual(document)
    expect(youtubeResearchRepository.items).toHaveLength(1)
  })

  it('stores the chapters with the document', async () => {
    const document = makeYoutubeResearchDocument({ chapters: makeYoutubeResearchChapters() })

    const result = await sut.execute({ projectId: project.id.toValue(), document })

    expect(result.research.props.document.chapters).toEqual(document.chapters)
  })

  it('replaces the stored research and keeps its id', async () => {
    const first = await sut.execute({ projectId: project.id.toValue(), document: makeYoutubeResearchDocument() })
    const document = makeYoutubeResearchDocument({ collectedAt: '2026-12-30' })

    const second = await sut.execute({ projectId: project.id.toValue(), document })

    expect(second.wasCreated).toBe(false)
    expect(second.research.id.toValue()).toBe(first.research.id.toValue())
    expect(youtubeResearchRepository.items).toHaveLength(1)
    expect(youtubeResearchRepository.items[0].props.document).toEqual(document)
  })

  it('rejects an unknown project and stores nothing', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), document: makeYoutubeResearchDocument() }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
    expect(youtubeResearchRepository.items).toHaveLength(0)
  })
})
