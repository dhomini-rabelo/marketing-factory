import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { requireTiktokRound } from '@domain/competitor-analysis/application/use-cases/tiktok/require-tiktok-round'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'

interface Payload {
  projectId: string
  roundId: string
}

type Response = TiktokRound

export class GetTiktokRoundUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'tiktokRound'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return requireTiktokRound(this.repos, { projectId, roundId: payload.roundId })
  }
}
