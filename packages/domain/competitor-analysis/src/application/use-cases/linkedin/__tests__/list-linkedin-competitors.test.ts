import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import {
  makeLinkedinCompetitorData,
  makeLinkedinCompetitorPayload,
  makeLinkedinPost,
} from '@domain/competitor-analysis/application/__tests__/factories/linkedin-competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryLinkedinCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/linkedin-competitor'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { ListLinkedinCompetitorsUseCase } from '@domain/competitor-analysis/application/use-cases/linkedin/list-linkedin-competitors'
import { CompetitorRole } from '@domain/competitor-analysis/enterprise/entities/competitor'
import { Project } from '@domain/projects'

describe('list linkedin competitors', () => {
  let projectRepository: InMemoryProjectRepository
  let competitorRepository: InMemoryCompetitorRepository
  let linkedinRepository: InMemoryLinkedinCompetitorRepository
  let project: Project
  let sut: ListLinkedinCompetitorsUseCase

  function saveFor(name: string, postCount: number, projectId = project.id) {
    linkedinRepository.items.push(
      makeLinkedinCompetitorData({
        projectId,
        name,
        normalizedName: name.toLowerCase(),
        data: makeLinkedinCompetitorPayload({
          competitor: name,
          status: 'partial',
          followers: null,
          collectedAt: '2026-12-06T15:20:00-03:00',
          posts: Array.from({ length: postCount }, () => makeLinkedinPost()),
        }),
      }),
    )
  }

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    linkedinRepository = new InMemoryLinkedinCompetitorRepository()
    project = makeProject()
    projectRepository.items.push(project)
    competitorRepository.items.push(
      makeCompetitor({ projectId: project.id, name: 'Beta', role: CompetitorRole.SECONDARY }),
      makeCompetitor({ projectId: project.id, name: 'Alfa', role: CompetitorRole.MAIN }),
      makeCompetitor({ projectId: project.id, name: 'Gama', role: CompetitorRole.SECONDARY }),
    )
    sut = new ListLinkedinCompetitorsUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      linkedinCompetitor: linkedinRepository,
    })
  })

  it('summarizes saved competitors with the main one first and the post count', async () => {
    saveFor('Beta', 3)
    saveFor('Alfa', 5)

    const list = await sut.execute({ projectId: project.id.toValue() })

    expect(list).toEqual([
      {
        name: 'Alfa',
        normalizedName: 'alfa',
        status: 'partial',
        followers: null,
        collectedAt: '2026-12-06T15:20:00-03:00',
        postCount: 5,
      },
      {
        name: 'Beta',
        normalizedName: 'beta',
        status: 'partial',
        followers: null,
        collectedAt: '2026-12-06T15:20:00-03:00',
        postCount: 3,
      },
    ])
  })

  it('leaves out competitors without saved posts and records of other projects', async () => {
    saveFor('Gama', 1, createID())

    const list = await sut.execute({ projectId: project.id.toValue() })

    expect(list).toEqual([])
  })

  it('rejects an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
