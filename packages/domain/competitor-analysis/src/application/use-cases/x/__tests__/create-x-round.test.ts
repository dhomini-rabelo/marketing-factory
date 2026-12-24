import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import { NoActiveCompetitorsError } from '@domain/competitor-analysis/application/errors/no-active-competitors-error'
import { CreateXRoundUseCase } from '@domain/competitor-analysis/application/use-cases/x/create-x-round'
import { ListXRoundsUseCase } from '@domain/competitor-analysis/application/use-cases/x/list-x-rounds'
import {
  CompetitorApproval,
  CompetitorRole,
} from '@domain/competitor-analysis/enterprise/entities/competitor'

let projectRepository: InMemoryProjectRepository
let competitorRepository: InMemoryCompetitorRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: CreateXRoundUseCase
const project = makeProject()

function input(overrides: Partial<Parameters<CreateXRoundUseCase['execute']>[0]> = {}) {
  return {
    projectId: project.id.toValue(),
    tool: 'grok-bot',
    startedAt: '2026-12-26T09:00:00-03:00',
    note: null,
    ...overrides,
  }
}

function approveList() {
  competitorRepository.approvals.set(project.id.toValue(), CompetitorApproval.APPROVED)
}

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  competitorRepository = new InMemoryCompetitorRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  sut = new CreateXRoundUseCase({
    project: projectRepository,
    competitor: competitorRepository,
    xRound: xRoundRepository,
  })
})

describe('CreateXRoundUseCase', () => {
  it('freezes the active competitors, main ones first', async () => {
    competitorRepository.items.push(
      makeCompetitor({ projectId: project.id, name: 'Otter', role: CompetitorRole.SECONDARY }),
      makeCompetitor({ projectId: project.id, name: ' tl;dv ', role: CompetitorRole.MAIN }),
      makeCompetitor({ projectId: project.id, name: 'Wrong', incorrect: true }),
      makeCompetitor({ projectId: createID(), name: 'Other project' }),
    )
    approveList()

    const round = await sut.execute(input({ note: '  first run  ' }))

    expect(round.props).toMatchObject({
      tool: 'grok-bot',
      startedAt: '2026-12-26T09:00:00-03:00',
      note: 'first run',
      expectedCompetitors: [
        { name: ' tl;dv ', normalizedName: 'tl;dv' },
        { name: 'Otter', normalizedName: 'otter' },
      ],
    })
    expect(xRoundRepository.rounds).toEqual([round])
  })

  it('stores a blank note as null', async () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id }))
    approveList()

    const round = await sut.execute(input({ note: '   ' }))

    expect(round.props.note).toBeNull()
  })

  it.each([
    [{ tool: 'manual' }, 'tool', 'INVALID_OPTION'],
    [{ startedAt: '' }, 'startedAt', 'REQUIRED'],
    [{ startedAt: '2026-12-26' }, 'startedAt', 'INVALID_DATE'],
    [{ startedAt: '2026-12-26T09:00:00' }, 'startedAt', 'INVALID_DATE'],
    [{ startedAt: '2026-02-30T09:00:00Z' }, 'startedAt', 'INVALID_DATE'],
    [{ note: some.stringWithLength(601) }, 'note', 'TOO_LONG'],
  ])('rejects %o', async (overrides, field, code) => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id }))
    approveList()

    await expect(sut.execute(input(overrides))).rejects.toMatchObject({
      fields: [expect.objectContaining({ field, code })],
    })
    expect(xRoundRepository.rounds).toEqual([])
  })

  it('keeps the listing working after refusing a round of the year 0000', async () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id }))
    approveList()
    const listRounds = new ListXRoundsUseCase({
      project: projectRepository,
      xRound: xRoundRepository,
    })

    await expect(sut.execute(input({ startedAt: '0000-01-01T00:00:00Z' }))).rejects.toMatchObject({
      fields: [expect.objectContaining({ field: 'startedAt', code: 'INVALID_DATE' })],
    })
    await expect(listRounds.execute({ projectId: project.id.toValue() })).resolves.toEqual({
      rounds: [],
    })
  })

  it('rejects a list that was not approved', async () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id }))

    await expect(sut.execute(input())).rejects.toBeInstanceOf(NoActiveCompetitorsError)
  })

  it('rejects an approved list where every competitor is incorrect', async () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id, incorrect: true }))
    approveList()

    await expect(sut.execute(input())).rejects.toBeInstanceOf(NoActiveCompetitorsError)
  })

  it('rejects an unknown project', async () => {
    await expect(sut.execute(input({ projectId: createID().toValue() }))).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
