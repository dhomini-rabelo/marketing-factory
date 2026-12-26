import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { YoutubeResearch } from '@domain/competitor-analysis/enterprise/entities/youtube-research'

interface Payload {
  projectId: string
}

type Response = YoutubeResearch

export class GetYoutubeResearchUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'youtubeResearch'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const research = await this.repos.youtubeResearch.findByProject(projectId)

    if (!research?.props.document.homeMarket) {
      throw new DomainError({ code: 'YOUTUBE_RESEARCH_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
    }

    return research
  }
}
