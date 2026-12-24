import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeChannelAnalysis } from '@domain/competitor-analysis/application/__tests__/factories/channel-analysis'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryChannelAnalysisRepository } from '@domain/competitor-analysis/application/__tests__/repositories/channel-analysis'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetSeoScoreUseCase } from '@domain/competitor-analysis/application/use-cases/channel/get-seo-score'
import { Channel } from '@domain/competitor-analysis/enterprise/entities/channel-analysis'
import { Project } from '@domain/projects'

describe('GetSeoScoreUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let channelAnalysisRepository: InMemoryChannelAnalysisRepository
  let project: Project
  let sut: GetSeoScoreUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    channelAnalysisRepository = new InMemoryChannelAnalysisRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new GetSeoScoreUseCase({
      project: projectRepository,
      channelAnalysis: channelAnalysisRepository,
    })
  })

  it('returns the score and the collection date saved for the seo row', async () => {
    const collectedAt = new Date('2026-11-19T12:03:35.000Z')
    channelAnalysisRepository.seoScores.push({ projectId: project.id, score: 9, collectedAt })

    const seoScore = await sut.execute({ projectId: project.id.toValue() })

    expect(seoScore).toEqual({ score: 9, collectedAt })
  })

  it('returns null when the project has no seo row', async () => {
    channelAnalysisRepository.items.push(
      makeChannelAnalysis({ projectId: project.id, channel: Channel.LINKEDIN, score: 6 }),
    )

    expect(await sut.execute({ projectId: project.id.toValue() })).toBeNull()
  })

  it('does not return the seo score of another project', async () => {
    channelAnalysisRepository.seoScores.push({
      projectId: createID(),
      score: 9,
      collectedAt: new Date(),
    })

    expect(await sut.execute({ projectId: project.id.toValue() })).toBeNull()
  })

  it('rejects an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
