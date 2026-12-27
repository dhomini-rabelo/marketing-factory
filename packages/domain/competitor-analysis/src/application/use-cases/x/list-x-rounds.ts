import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  XRoundSummary,
  buildXRoundSummary,
} from '@domain/competitor-analysis/application/utils/build-x-round-summary'
import { XRound } from '@domain/competitor-analysis/enterprise/entities/x-round'

interface Payload {
  projectId: string
}

type Response = { rounds: XRoundSummary[] }

export class ListXRoundsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const rounds = await this.repos.xRound.listRounds(projectId)
    const newestFirst = [...rounds].sort(compareByNewest)
    const summaries = await Promise.all(newestFirst.map((round) => this.buildSummary(round)))

    return { rounds: summaries }
  }

  private async buildSummary(round: XRound): Promise<XRoundSummary> {
    return buildXRoundSummary({
      round,
      competitors: await this.repos.xRound.listCompetitors(round.id),
      documents: await this.repos.xRound.listDocuments(round.id),
    })
  }
}

function compareByNewest(first: XRound, second: XRound): number {
  const startedDifference =
    Date.parse(second.props.startedAt) - Date.parse(first.props.startedAt)

  return startedDifference || second.props.createdAt.getTime() - first.props.createdAt.getTime()
}
