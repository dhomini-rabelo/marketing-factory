import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { findXExpectedCompetitor } from '@domain/competitor-analysis/application/use-cases/x/find-x-expected-competitor'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

interface Payload {
  projectId: string
  roundId: string
  name: string
}

type Response = XCompetitorData

export class GetXCompetitorUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const round = await resolveXRound(this.repos, { projectId, roundId: payload.roundId })
    const expected = findXExpectedCompetitor(round, payload.name)
    const competitor = await this.repos.xRound.findCompetitor({
      roundId: round.id,
      normalizedName: expected.normalizedName,
    })

    if (!competitor) {
      throw new DomainError({ code: 'X_COMPETITOR_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
    }

    return competitor
  }
}
