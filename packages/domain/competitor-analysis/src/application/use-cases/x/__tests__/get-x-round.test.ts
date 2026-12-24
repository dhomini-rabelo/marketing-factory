import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXCompetitorData,
  makeXCreatorsDocument,
  makeXRound,
  makeXRoundDocument,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { GetXRoundUseCase } from '@domain/competitor-analysis/application/use-cases/x/get-x-round'
import { XRoundDocumentKind } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: GetXRoundUseCase
const project = makeProject()

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  sut = new GetXRoundUseCase({ project: projectRepository, xRound: xRoundRepository })
})

describe('GetXRoundUseCase', () => {
  it('returns the summary and the saved documents, competitors in the expected order', async () => {
    const round = makeXRound({
      projectId: project.id,
      expectedCompetitors: [
        { name: 'First', normalizedName: 'first' },
        { name: 'Second', normalizedName: 'second' },
      ],
    })
    const second = makeXCompetitorData({ roundId: round.id, name: 'Second' })
    const first = makeXCompetitorData({ roundId: round.id, name: 'First' })
    const creators = makeXCreatorsDocument()
    xRoundRepository.rounds.push(round)
    xRoundRepository.competitors.push(second, first, makeXCompetitorData())
    xRoundRepository.documents.push(
      makeXRoundDocument({
        kind: XRoundDocumentKind.CREATORS,
        roundId: round.id,
        data: creators,
      }),
    )

    const response = await sut.execute({
      projectId: project.id.toValue(),
      roundId: round.id.toValue(),
    })

    expect(response).toMatchObject({ category: null, synthesis: null })
    expect(response.competitors).toEqual([first, second])
    expect(response.creators).toBe(creators)
    expect(response.summary).toMatchObject({ savedCompetitorsCount: 2, status: 'partial' })
  })

  it('rejects a round of another project', async () => {
    const round = makeXRound()
    xRoundRepository.rounds.push(round)

    await expect(
      sut.execute({ projectId: project.id.toValue(), roundId: round.id.toValue() }),
    ).rejects.toMatchObject({ response: { code: 'X_ROUND_NOT_FOUND' } })
  })

  it('rejects an unknown project', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), roundId: createID().toValue() }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
