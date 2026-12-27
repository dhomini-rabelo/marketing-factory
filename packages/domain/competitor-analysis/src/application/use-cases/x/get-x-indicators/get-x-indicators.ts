import { ID, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { readXIndicatorsInput } from '@domain/competitor-analysis/application/use-cases/x/get-x-indicators/read-x-indicators-input'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import {
  XIndicators,
  buildXIndicators,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-indicators'

interface Payload {
  projectId: string
  roundId: string
}

type Response = XIndicators & {
  roundId: ID
  previousRoundId: ID | null
}

export class GetXIndicatorsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const round = await resolveXRound(this.repos, { projectId, roundId: payload.roundId })
    const { input, previousRoundId } = await readXIndicatorsInput(this.repos, round)

    return {
      ...buildXIndicators(input),
      roundId: round.id,
      previousRoundId,
    }
  }
}
