import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeTiktokRound,
  makeTiktokRoundData,
} from '@domain/competitor-analysis/application/__tests__/factories/tiktok-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryTiktokRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/tiktok-round'
import { ListTiktokRoundsUseCase } from '@domain/competitor-analysis/application/use-cases/tiktok/list-tiktok-rounds'
import { Project } from '@domain/projects'
import { beforeEach, describe, expect, it } from 'vitest'

describe('ListTiktokRoundsUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let tiktokRoundRepository: InMemoryTiktokRoundRepository
  let project: Project
  let sut: ListTiktokRoundsUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    tiktokRoundRepository = new InMemoryTiktokRoundRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new ListTiktokRoundsUseCase({
      project: projectRepository,
      tiktokRound: tiktokRoundRepository,
    })
  })

  function makeRound(collectedAt: string, createdAt: string) {
    return makeTiktokRound({
      projectId: project.id,
      data: makeTiktokRoundData({ collectedAt }),
      createdAt: new Date(createdAt),
    })
  }

  it('returns an empty list for a project without rounds', async () => {
    tiktokRoundRepository.rounds.push(makeTiktokRound({ projectId: createID() }))

    const response = await sut.execute({ projectId: project.id.toValue() })

    expect(response).toEqual({ rounds: [] })
  })

  it('lists the rounds of the project by collection date and then by creation', async () => {
    const oldest = makeRound('2026-11-01', '2026-12-20')
    const firstCreated = makeRound('2026-12-10', '2026-12-11')
    const lastCreated = makeRound('2026-12-10', '2026-12-12')
    tiktokRoundRepository.rounds.push(
      firstCreated,
      oldest,
      makeTiktokRound({ projectId: createID() }),
      lastCreated,
    )

    const response = await sut.execute({ projectId: project.id.toValue() })

    expect(response).toEqual({ rounds: [lastCreated, firstCreated, oldest] })
  })

  it('refuses a project that does not exist', async () => {
    const promise = sut.execute({ projectId: createID().toValue() })

    await expect(promise).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
