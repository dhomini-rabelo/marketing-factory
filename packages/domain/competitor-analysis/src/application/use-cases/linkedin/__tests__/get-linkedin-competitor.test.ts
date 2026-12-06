import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeLinkedinCompetitorData } from '@domain/competitor-analysis/application/__tests__/factories/linkedin-competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryLinkedinCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/linkedin-competitor'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetLinkedinCompetitorUseCase } from '@domain/competitor-analysis/application/use-cases/linkedin/get-linkedin-competitor'
import { Project } from '@domain/projects'

describe('get linkedin competitor', () => {
  let projectRepository: InMemoryProjectRepository
  let competitorRepository: InMemoryCompetitorRepository
  let linkedinRepository: InMemoryLinkedinCompetitorRepository
  let project: Project
  let sut: GetLinkedinCompetitorUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    linkedinRepository = new InMemoryLinkedinCompetitorRepository()
    project = makeProject()
    projectRepository.items.push(project)
    competitorRepository.items.push(makeCompetitor({ projectId: project.id, name: 'Alfa Pesquisa' }))
    sut = new GetLinkedinCompetitorUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      linkedinCompetitor: linkedinRepository,
    })
  })

  it('returns the saved record by competitor name', async () => {
    const saved = makeLinkedinCompetitorData({
      projectId: project.id,
      name: 'Alfa Pesquisa',
      normalizedName: 'alfa pesquisa',
    })
    linkedinRepository.items.push(saved)

    const found = await sut.execute({ projectId: project.id.toValue(), name: 'ALFA pesquisa' })

    expect(found).toBe(saved)
  })

  it('fails with not found when the competitor has no saved posts', async () => {
    await expect(
      sut.execute({ projectId: project.id.toValue(), name: 'Alfa Pesquisa' }),
    ).rejects.toMatchObject({ response: { code: 'LINKEDIN_POSTS_NOT_FOUND' } })
  })

  it('does not read the record of another project', async () => {
    linkedinRepository.items.push(
      makeLinkedinCompetitorData({
        projectId: createID(),
        name: 'Alfa Pesquisa',
        normalizedName: 'alfa pesquisa',
      }),
    )

    await expect(
      sut.execute({ projectId: project.id.toValue(), name: 'Alfa Pesquisa' }),
    ).rejects.toMatchObject({ response: { code: 'LINKEDIN_POSTS_NOT_FOUND' } })
  })

  it('rejects a name outside the project list', async () => {
    await expect(
      sut.execute({ projectId: project.id.toValue(), name: 'Unknown' }),
    ).rejects.toMatchObject({ response: { code: 'COMPETITOR_NOT_FOUND' } })
  })

  it('rejects an unknown project', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), name: 'Alfa Pesquisa' }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
