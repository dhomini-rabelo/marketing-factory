import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import type { SeoScore } from '@domain/competitor-analysis/enterprise/entities/channel-analysis'

interface Payload {
  projectId: string
}

type Response = SeoScore | null

export class GetSeoScoreUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'channelAnalysis'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return this.repos.channelAnalysis.findSeoScore(projectId)
  }
}
