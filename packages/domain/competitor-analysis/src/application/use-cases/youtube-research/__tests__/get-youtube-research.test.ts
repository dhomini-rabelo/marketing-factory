import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeYoutubeResearchDocument } from '@domain/competitor-analysis/application/__tests__/factories/youtube-research'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryYoutubeResearchRepository } from '@domain/competitor-analysis/application/__tests__/repositories/youtube-research'
import { GetYoutubeResearchUseCase } from '@domain/competitor-analysis/application/use-cases/youtube-research/get-youtube-research'
import {
  YoutubeResearch,
  YoutubeResearchDocument,
} from '@domain/competitor-analysis/enterprise/entities/youtube-research'
import { Project } from '@domain/projects'

describe('GetYoutubeResearchUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let youtubeResearchRepository: InMemoryYoutubeResearchRepository
  let project: Project
  let sut: GetYoutubeResearchUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    youtubeResearchRepository = new InMemoryYoutubeResearchRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new GetYoutubeResearchUseCase({
      project: projectRepository,
      youtubeResearch: youtubeResearchRepository,
    })
  })

  it('returns the research of the project', async () => {
    const stored = YoutubeResearch.create({ projectId: project.id, document: makeYoutubeResearchDocument() })
    youtubeResearchRepository.items.push(stored)

    await expect(sut.execute({ projectId: project.id.toValue() })).resolves.toEqual(stored)
  })

  it('rejects a project without research, even when another project has one', async () => {
    youtubeResearchRepository.items.push(
      YoutubeResearch.create({ projectId: createID(), document: makeYoutubeResearchDocument() }),
    )

    await expect(sut.execute({ projectId: project.id.toValue() })).rejects.toMatchObject({
      response: { code: 'YOUTUBE_RESEARCH_NOT_FOUND' },
    })
  })

  it('treats research saved in the previous format as not collected', async () => {
    const { homeMarket: _homeMarket, ...previousFormat } = makeYoutubeResearchDocument()
    youtubeResearchRepository.items.push(
      YoutubeResearch.create({ projectId: project.id, document: previousFormat as YoutubeResearchDocument }),
    )

    await expect(sut.execute({ projectId: project.id.toValue() })).rejects.toMatchObject({
      response: { code: 'YOUTUBE_RESEARCH_NOT_FOUND' },
    })
  })

  it('rejects an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
