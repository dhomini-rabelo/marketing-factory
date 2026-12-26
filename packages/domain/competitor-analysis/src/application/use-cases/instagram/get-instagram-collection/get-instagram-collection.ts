import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramCollectionUsage,
  checkInstagramCollection,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/check-instagram-collection'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import {
  InstagramCollection,
  InstagramCollectionStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

interface Payload {
  projectId: string
  collectionId: string
}

export type InstagramCollectionProgress = {
  collection: InstagramCollection
  status: InstagramCollectionStatus
  steps: InstagramCollectionUsage['steps']
  pages: InstagramCollectionUsage['pages']
  posts: { total: number; discarded: number; partial: number; awaitingRead: number }
}

export class GetInstagramCollectionUseCase implements UseCase<
  Payload,
  InstagramCollectionProgress
> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramSession'
    >,
  ) {}

  async execute(payload: Payload): Promise<InstagramCollectionProgress> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    const usage = checkInstagramCollection({
      sessions: await this.repos.instagramSession.listSessions(collection.id),
      pages: await this.repos.instagramSession.listPages(collection.id),
    })

    return {
      collection,
      status: InstagramCollectionStatus.PARTIAL,
      ...usage,
      posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
    }
  }
}
