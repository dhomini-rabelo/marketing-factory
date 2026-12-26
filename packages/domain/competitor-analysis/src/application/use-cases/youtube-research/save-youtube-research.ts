import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  YoutubeResearch,
  YoutubeResearchDocument,
} from '@domain/competitor-analysis/enterprise/entities/youtube-research'

interface Payload {
  projectId: string
  document: YoutubeResearchDocument
}

type Response = { research: YoutubeResearch; wasCreated: boolean }

export class SaveYoutubeResearchUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'youtubeResearch'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return this.repos.youtubeResearch.replaceForProject(
      YoutubeResearch.create({ projectId, document: payload.document }),
    )
  }
}
