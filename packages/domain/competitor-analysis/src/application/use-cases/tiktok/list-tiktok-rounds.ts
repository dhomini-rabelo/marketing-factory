import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'

interface Payload {
  projectId: string
}

type Response = { rounds: TiktokRound[] }

export class ListTiktokRoundsUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'tiktokRound'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const rounds = await this.repos.tiktokRound.listByProject(projectId)

    return { rounds }
  }
}
