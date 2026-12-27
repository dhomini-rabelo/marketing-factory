import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import type { InstagramExternalPage } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

interface Payload {
  projectId: string
  collectionId: string
}

type Response = { pages: InstagramExternalPage[] }

export class ListInstagramExternalPagesUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramExternalPage'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    return { pages: await this.repos.instagramExternalPage.list(collection.id) }
  }
}
