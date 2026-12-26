import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { YoutubeCollection } from '@domain/competitor-analysis/enterprise/entities/youtube-collection'

interface Payload {
  projectId: string
}

type Response = YoutubeCollection

export class GetYoutubeCollectionUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'youtubeCollection'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await this.repos.youtubeCollection.findByProject(projectId)

    if (!collection) {
      throw new DomainError({ code: 'YOUTUBE_COLLECTION_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
    }

    return collection
  }
}
