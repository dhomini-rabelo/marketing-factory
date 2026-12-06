import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import {
  makeLinkedinCompetitorPayload,
  makeLinkedinPost,
} from '@domain/competitor-analysis/application/__tests__/factories/linkedin-competitor'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryLinkedinCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/linkedin-competitor'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { SaveLinkedinCompetitorUseCase } from '@domain/competitor-analysis/application/use-cases/linkedin/save-linkedin-competitor'
import { Project } from '@domain/projects'

describe('save linkedin competitor', () => {
  let projectRepository: InMemoryProjectRepository
  let competitorRepository: InMemoryCompetitorRepository
  let linkedinRepository: InMemoryLinkedinCompetitorRepository
  let project: Project
  let sut: SaveLinkedinCompetitorUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    linkedinRepository = new InMemoryLinkedinCompetitorRepository()
    project = makeProject()
    projectRepository.items.push(project)
    competitorRepository.items.push(
      makeCompetitor({ projectId: project.id, name: 'Alfa Pesquisa' }),
      makeCompetitor({ projectId: project.id, name: 'Beta Insights' }),
    )
    sut = new SaveLinkedinCompetitorUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      linkedinCompetitor: linkedinRepository,
    })
  })

  it('stores the posts under the project name and normalized name', async () => {
    const data = makeLinkedinCompetitorPayload()

    const saved = await sut.execute({
      projectId: project.id.toValue(),
      name: '  ALFA PESQUISA',
      data,
    })

    expect(saved.wasCreated).toBe(true)
    expect(saved.data.props.name).toBe('Alfa Pesquisa')
    expect(saved.data.props.normalizedName).toBe('alfa pesquisa')
    expect(saved.data.props.projectId).toEqual(project.id)
    expect(saved.data.props.data).toBe(data)
    expect(linkedinRepository.items).toEqual([saved.data])
  })

  it('replaces the previous record of the same competitor', async () => {
    const first = await sut.execute({
      projectId: project.id.toValue(),
      name: 'Alfa Pesquisa',
      data: makeLinkedinCompetitorPayload({ posts: [makeLinkedinPost()] }),
    })
    const newer = makeLinkedinCompetitorPayload({ posts: [makeLinkedinPost(), makeLinkedinPost()] })

    const second = await sut.execute({
      projectId: project.id.toValue(),
      name: 'alfa pesquisa',
      data: newer,
    })

    expect(first.wasCreated).toBe(true)
    expect(second.wasCreated).toBe(false)
    expect(linkedinRepository.items).toHaveLength(1)
    expect(linkedinRepository.items[0].props.data).toBe(newer)
  })

  it('does not change another competitor of the same project', async () => {
    const other = await sut.execute({
      projectId: project.id.toValue(),
      name: 'Beta Insights',
      data: makeLinkedinCompetitorPayload(),
    })

    await sut.execute({
      projectId: project.id.toValue(),
      name: 'Alfa Pesquisa',
      data: makeLinkedinCompetitorPayload(),
    })

    expect(linkedinRepository.items).toHaveLength(2)
    expect(linkedinRepository.items).toContain(other.data)
  })

  it('rejects a name outside the project list', async () => {
    await expect(
      sut.execute({
        projectId: project.id.toValue(),
        name: 'Unknown',
        data: makeLinkedinCompetitorPayload(),
      }),
    ).rejects.toMatchObject({ response: { code: 'COMPETITOR_NOT_FOUND' } })
  })

  it('rejects an unknown project', async () => {
    await expect(
      sut.execute({
        projectId: createID().toValue(),
        name: 'Alfa Pesquisa',
        data: makeLinkedinCompetitorPayload(),
      }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
