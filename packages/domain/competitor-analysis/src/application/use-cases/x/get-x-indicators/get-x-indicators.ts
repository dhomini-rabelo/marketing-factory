import { ID, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  XPreviousRound,
  findPreviousXRound,
} from '@domain/competitor-analysis/application/use-cases/x/get-x-indicators/find-previous-x-round'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import {
  XIndicators,
  buildXIndicators,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-indicators'
import type { XIndicatorsReading } from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'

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

    const previousRound = await findPreviousXRound(this.repos, round)
    const indicators = buildXIndicators({
      expectedCompetitors: round.props.expectedCompetitors,
      competitors: await this.repos.xRound.listCompetitors(round.id),
      documents: await this.repos.xRound.listDocuments(round.id),
      previous: await this.readPrevious(previousRound),
    })

    return {
      ...indicators,
      roundId: round.id,
      previousRoundId: previousRound?.round.id ?? null,
    }
  }

  private async readPrevious(previous: XPreviousRound | null): Promise<XIndicatorsReading | null> {
    if (!previous) {
      return null
    }

    return {
      competitors: previous.competitors,
      documents: await this.repos.xRound.listDocuments(previous.round.id),
    }
  }
}
