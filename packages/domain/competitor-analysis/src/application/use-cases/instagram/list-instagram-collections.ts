import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { loadInstagramCollectionUsage } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/load-instagram-collection-usage'
import {
  InstagramCollection,
  InstagramCollectionStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

interface Payload {
  projectId: string
}

export type InstagramCollectionSummary = {
  collection: InstagramCollection
  isLatest: boolean
  status: InstagramCollectionStatus
}

type Response = { collections: InstagramCollectionSummary[] }

export class ListInstagramCollectionsUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramSession' | 'instagramAnswer'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collections = await this.repos.instagramCollection.listCollections(projectId)
    const summaries = await Promise.all(
      collections.map(async (collection, index) => {
        const { status } = await loadInstagramCollectionUsage(this.repos, collection.id)

        return { collection, isLatest: index === collections.length - 1, status }
      }),
    )

    return { collections: summaries.reverse() }
  }
}
