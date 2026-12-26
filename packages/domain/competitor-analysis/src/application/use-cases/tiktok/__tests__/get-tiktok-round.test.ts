import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeTiktokRound } from '@domain/competitor-analysis/application/__tests__/factories/tiktok-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryTiktokRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/tiktok-round'
import { GetTiktokRoundUseCase } from '@domain/competitor-analysis/application/use-cases/tiktok/get-tiktok-round'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'
import { Project } from '@domain/projects'
import { beforeEach, describe, expect, it } from 'vitest'

describe('GetTiktokRoundUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let tiktokRoundRepository: InMemoryTiktokRoundRepository
  let project: Project
  let round: TiktokRound
  let sut: GetTiktokRoundUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    tiktokRoundRepository = new InMemoryTiktokRoundRepository()
    project = makeProject()
    projectRepository.items.push(project)
    round = makeTiktokRound({ projectId: project.id })
    tiktokRoundRepository.rounds.push(round)
    sut = new GetTiktokRoundUseCase({
      project: projectRepository,
      tiktokRound: tiktokRoundRepository,
    })
  })

  it('returns the round of the project', async () => {
    const response = await sut.execute({
      projectId: project.id.toValue(),
      roundId: round.id.toValue(),
    })

    expect(response).toBe(round)
  })

  it('does not find a round that does not exist', async () => {
    const promise = sut.execute({
      projectId: project.id.toValue(),
      roundId: createID().toValue(),
    })

    await expect(promise).rejects.toMatchObject({ response: { code: 'TIKTOK_ROUND_NOT_FOUND' } })
  })

  it('does not find the round of another project', async () => {
    const otherProject = makeProject()
    projectRepository.items.push(otherProject)

    const promise = sut.execute({
      projectId: otherProject.id.toValue(),
      roundId: round.id.toValue(),
    })

    await expect(promise).rejects.toMatchObject({ response: { code: 'TIKTOK_ROUND_NOT_FOUND' } })
  })
})
