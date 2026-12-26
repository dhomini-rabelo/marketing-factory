import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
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
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'instagramCollection'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collections = await this.repos.instagramCollection.listCollections(projectId)
    const summaries = collections.map((collection, index) => ({
      collection,
      isLatest: index === collections.length - 1,
      status: InstagramCollectionStatus.PARTIAL,
    }))

    return { collections: summaries.reverse() }
  }
}
