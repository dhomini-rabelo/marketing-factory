import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeTiktokQueries,
  makeTiktokRound,
  makeTiktokRoundData,
} from '@domain/competitor-analysis/application/__tests__/factories/tiktok-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryTiktokRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/tiktok-round'
import {
  TiktokRoundRejectedError,
  TiktokRoundRule,
} from '@domain/competitor-analysis/application/errors/tiktok-round-rejected-error'
import { ReplaceTiktokRoundUseCase } from '@domain/competitor-analysis/application/use-cases/tiktok/replace-tiktok-round'
import {
  TiktokRound,
  TiktokRoundStatus,
  getTiktokRoundStatus,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round'
import { TiktokRoundData } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { Project } from '@domain/projects'
import { beforeEach, describe, expect, it } from 'vitest'

describe('ReplaceTiktokRoundUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let tiktokRoundRepository: InMemoryTiktokRoundRepository
  let project: Project
  let round: TiktokRound
  let otherRound: TiktokRound
  let sut: ReplaceTiktokRoundUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    tiktokRoundRepository = new InMemoryTiktokRoundRepository()
    project = makeProject()
    projectRepository.items.push(project)
    const createdAt = new Date('2026-12-01')
    round = makeTiktokRound({ projectId: project.id, createdAt, savedAt: createdAt })
    otherRound = makeTiktokRound({ projectId: project.id })
    tiktokRoundRepository.rounds.push(round, otherRound)
    sut = new ReplaceTiktokRoundUseCase({
      project: projectRepository,
      tiktokRound: tiktokRoundRepository,
    })
  })

  it('replaces the data keeping the id and the creation date', async () => {
    const data = makeTiktokRoundData()

    const replaced = await sut.execute({
      projectId: project.id.toValue(),
      roundId: round.id.toValue(),
      data,
    })

    expect(replaced.id.isEqual(round.id)).toBe(true)
    expect(replaced.props.data).toEqual(data)
    expect(replaced.props.createdAt).toEqual(round.props.createdAt)
    expect(replaced.props.savedAt.getTime()).toBeGreaterThan(round.props.savedAt.getTime())
    expect(tiktokRoundRepository.rounds).toEqual([replaced, otherRound])
  })

  it('does not find the round of another project', async () => {
    const otherProject = makeProject()
    projectRepository.items.push(otherProject)

    const promise = sut.execute({
      projectId: otherProject.id.toValue(),
      roundId: round.id.toValue(),
      data: makeTiktokRoundData(),
    })

    await expect(promise).rejects.toMatchObject({ response: { code: 'TIKTOK_ROUND_NOT_FOUND' } })
    expect(tiktokRoundRepository.rounds).toEqual([round, otherRound])
  })

  it('keeps the previous version when the new data is refused', async () => {
    const data = makeTiktokRoundData()
    data.queries.push({ ...data.queries[0] })

    const promise = sut.execute({
      projectId: project.id.toValue(),
      roundId: round.id.toValue(),
      data,
    })

    await expect(promise).rejects.toBeInstanceOf(TiktokRoundRejectedError)
    expect(tiktokRoundRepository.rounds).toEqual([round, otherRound])
  })

  function saveRound(data: TiktokRoundData) {
    const savedRound = makeTiktokRound({ projectId: project.id, data })
    tiktokRoundRepository.rounds = [savedRound]

    return savedRound
  }

  function replace(savedRound: TiktokRound, data: TiktokRoundData) {
    return sut.execute({
      projectId: project.id.toValue(),
      roundId: savedRound.id.toValue(),
      data,
    })
  }

  it.each([
    { change: 'adding the version', saved: undefined, sent: 2 as const, variables: [] },
    { change: 'omitting the version', saved: 2 as const, sent: undefined, variables: ['2'] },
  ])(
    'refuses $change of a saved round and keeps it whole',
    async ({ saved, sent, variables }) => {
      const data = makeTiktokRoundData({ scriptVersion: saved })
      const savedRound = saveRound(data)

      const promise = replace(savedRound, makeTiktokRoundData({ scriptVersion: sent }))

      await expect(promise).rejects.toBeInstanceOf(TiktokRoundRejectedError)
      await expect(promise).rejects.toMatchObject({
        fields: [
          { field: 'scriptVersion', code: TiktokRoundRule.SCRIPT_VERSION_CHANGED, variables },
        ],
      })
      expect(tiktokRoundRepository.rounds).toEqual([savedRound])
      expect(savedRound.props.data).toBe(data)
    },
  )

  it.each([
    { script: 'first', scriptVersion: undefined, total: 33 },
    { script: 'second', scriptVersion: 2 as const, total: 51 },
  ])(
    'completes a partial round of the $script script with $total items',
    async ({ scriptVersion, total }) => {
      const savedRound = saveRound(
        makeTiktokRoundData({ scriptVersion, queries: makeTiktokQueries(20) }),
      )

      const replaced = await replace(
        savedRound,
        makeTiktokRoundData({ scriptVersion, queries: makeTiktokQueries(total) }),
      )

      expect(getTiktokRoundStatus(replaced)).toBe(TiktokRoundStatus.COMPLETE)
      expect(replaced.props.data.queries).toHaveLength(total)
    },
  )
})
