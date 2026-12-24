import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXCompetitorData,
  makeXRound,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { GetXCompetitorUseCase } from '@domain/competitor-analysis/application/use-cases/x/get-x-competitor'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: GetXCompetitorUseCase
const project = makeProject()
const round = makeXRound({
  projectId: project.id,
  expectedCompetitors: [{ name: 'Acme', normalizedName: 'acme' }],
})

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  xRoundRepository.rounds.push(round)
  sut = new GetXCompetitorUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function get(name: string) {
  return sut.execute({
    projectId: project.id.toValue(),
    roundId: round.id.toValue(),
    name,
  })
}

describe('GetXCompetitorUseCase', () => {
  it('returns the saved competitor, ignoring case and outer spaces in the name', async () => {
    const competitor = makeXCompetitorData({ roundId: round.id, name: 'Acme' })
    xRoundRepository.competitors.push(competitor)

    const response = await get(' ACME ')

    expect(response).toBe(competitor)
  })

  it('refuses a competitor outside the round and one without data', async () => {
    await expect(get('Unknown')).rejects.toMatchObject({ response: { code: 'COMPETITOR_NOT_FOUND' } })
    await expect(get('Acme')).rejects.toMatchObject({ response: { code: 'X_COMPETITOR_NOT_FOUND' } })
  })
})
