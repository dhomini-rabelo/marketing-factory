import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXRound,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { GetXIndicatorsUseCase } from '@domain/competitor-analysis/application/use-cases/x/get-x-indicators/get-x-indicators'
import { XCollectionStatus } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound, XTool } from '@domain/competitor-analysis/enterprise/entities/x-round'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: GetXIndicatorsUseCase
const project = makeProject()

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  sut = new GetXIndicatorsUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function saveRound(input: {
  startedAt: string
  tool?: XTool
  status?: XCollectionStatus
  followers?: number
}): XRound {
  const round = makeXRound({
    projectId: project.id,
    startedAt: input.startedAt,
    tool: input.tool ?? XTool.GROK_BOT,
    expectedCompetitors: [{ name: 'Acme', normalizedName: 'acme' }],
  })
  const data = makeXCompetitorDocument({ status: input.status ?? XCollectionStatus.COMPLETE })
  data.profile.followers = input.followers ?? 100
  xRoundRepository.rounds.push(round)
  xRoundRepository.competitors.push(
    makeXCompetitorData({ roundId: round.id, name: 'Acme', data }),
  )

  return round
}

function execute(round: XRound) {
  return sut.execute({ projectId: project.id.toString(), roundId: round.id.toString() })
}

describe('GetXIndicatorsUseCase', () => {
  it('compares with the newest earlier round of the same tool with a complete competitor', async () => {
    saveRound({ startedAt: '2026-09-01T09:00:00-03:00', followers: 10 })
    const expected = saveRound({ startedAt: '2026-10-01T09:00:00-03:00', followers: 50 })
    saveRound({ startedAt: '2026-11-01T09:00:00-03:00', status: XCollectionStatus.PARTIAL })
    saveRound({ startedAt: '2026-11-02T09:00:00-03:00', tool: XTool.EXAMPLE })
    const round = saveRound({ startedAt: '2026-12-01T09:00:00-03:00', followers: 80 })
    saveRound({ startedAt: '2026-12-02T09:00:00-03:00' })

    const response = await execute(round)

    expect(response.roundId).toEqual(round.id)
    expect(response.previousRoundId).toEqual(expected.id)
    expect(
      response.indicators.find((indicator) => indicator.key === 'competitor/Acme/followers'),
    ).toMatchObject({ value: 80, previous: 50 })
  })

  it('never compares a claude-code round', async () => {
    saveRound({ startedAt: '2026-10-01T09:00:00-03:00', tool: XTool.CLAUDE_CODE })
    const round = saveRound({ startedAt: '2026-12-01T09:00:00-03:00', tool: XTool.CLAUDE_CODE })

    const response = await execute(round)

    expect(response.previousRoundId).toBeNull()
    expect(response.indicators.every((indicator) => indicator.previous === null)).toBe(true)
  })

  it('returns empty lists for a round without documents', async () => {
    const round = makeXRound({ projectId: project.id })
    xRoundRepository.rounds.push(round)

    const response = await execute(round)

    expect(response).toMatchObject({ previousRoundId: null, indicators: [], posts: [] })
  })

  it('refuses a round that does not exist', async () => {
    await expect(
      sut.execute({ projectId: project.id.toString(), roundId: createID().toString() }),
    ).rejects.toThrow('X_ROUND_NOT_FOUND')
  })
})
