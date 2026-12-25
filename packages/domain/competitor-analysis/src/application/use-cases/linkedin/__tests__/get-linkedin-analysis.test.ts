import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeLinkedinAnalysis } from '@domain/competitor-analysis/application/__tests__/factories/linkedin-analysis'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryLinkedinAnalysisRepository } from '@domain/competitor-analysis/application/__tests__/repositories/linkedin-analysis'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetLinkedinAnalysisUseCase } from '@domain/competitor-analysis/application/use-cases/linkedin/get-linkedin-analysis'
import { Project } from '@domain/projects'

describe('get linkedin analysis', () => {
  let projectRepository: InMemoryProjectRepository
  let analysisRepository: InMemoryLinkedinAnalysisRepository
  let project: Project
  let sut: GetLinkedinAnalysisUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    analysisRepository = new InMemoryLinkedinAnalysisRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new GetLinkedinAnalysisUseCase({
      project: projectRepository,
      linkedinAnalysis: analysisRepository,
    })
  })

  it('returns the analysis saved for the project', async () => {
    const analysis = makeLinkedinAnalysis({ projectId: project.id })
    analysisRepository.items.push(analysis, makeLinkedinAnalysis())

    const found = await sut.execute({ projectId: project.id.toValue() })

    expect(found).toBe(analysis)
  })

  it('rejects when the project has no analysis yet', async () => {
    await expect(sut.execute({ projectId: project.id.toValue() })).rejects.toMatchObject({
      response: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND' },
    })
  })

  it('rejects an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
