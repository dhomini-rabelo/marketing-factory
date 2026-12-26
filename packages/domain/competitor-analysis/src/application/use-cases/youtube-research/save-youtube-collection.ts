import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { validateKnownCompetitors } from '@domain/competitor-analysis/application/utils/validate-known-competitors'
import {
  YoutubeCollection,
  YoutubeCollectionDocument,
} from '@domain/competitor-analysis/enterprise/entities/youtube-collection'

interface Payload {
  projectId: string
  document: YoutubeCollectionDocument
}

type Response = { collection: YoutubeCollection; wasCreated: boolean }

export class SaveYoutubeCollectionUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'competitor' | 'youtubeCollection'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const competitors = await this.repos.competitor.listByProject(projectId)

    validateKnownCompetitors(
      payload.document.competitors.map(({ name }) => name),
      competitors,
    )

    return this.repos.youtubeCollection.replaceForProject(
      YoutubeCollection.create({ projectId, document: payload.document }),
    )
  }
}
