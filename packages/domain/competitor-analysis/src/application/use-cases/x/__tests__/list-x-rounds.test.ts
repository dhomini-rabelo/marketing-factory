import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXCompetitorData,
  makeXRound,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { ListXRoundsUseCase } from '@domain/competitor-analysis/application/use-cases/x/list-x-rounds'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: ListXRoundsUseCase
const project = makeProject()

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  sut = new ListXRoundsUseCase({ project: projectRepository, xRound: xRoundRepository })
})

describe('ListXRoundsUseCase', () => {
  it('lists the rounds of the project from the newest instant to the oldest', async () => {
    const earlier = makeXRound({ projectId: project.id, startedAt: '2026-12-26T09:00:00Z' })
    const later = makeXRound({ projectId: project.id, startedAt: '2026-12-26T08:00:00-03:00' })
    xRoundRepository.rounds.push(earlier, later, makeXRound())

    const { rounds } = await sut.execute({ projectId: project.id.toValue() })

    expect(rounds.map((summary) => summary.round)).toEqual([later, earlier])
  })

  it('summarizes each round', async () => {
    const round = makeXRound({
      projectId: project.id,
      expectedCompetitors: [
        { name: 'tl;dv', normalizedName: 'tl;dv' },
        { name: 'Fathom', normalizedName: 'fathom' },
      ],
    })
    xRoundRepository.rounds.push(round)
    xRoundRepository.competitors.push(makeXCompetitorData({ roundId: round.id, name: 'tl;dv' }))

    const { rounds } = await sut.execute({ projectId: project.id.toValue() })

    expect(rounds[0]).toMatchObject({
      status: 'partial',
      period: { start: '2025-12-26', end: '2026-12-26' },
      savedCompetitorsCount: 1,
      signalTopics: [],
      staleSynthesis: false,
      missing: { competitors: [{ name: 'Fathom', reason: 'not_saved' }] },
    })
  })

  it('rejects an unknown project', async () => {
    await expect(sut.execute({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
