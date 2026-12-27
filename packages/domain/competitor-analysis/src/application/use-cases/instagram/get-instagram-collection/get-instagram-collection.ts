import { UseCase, createID } from '@domain/base'
import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import type { InstagramCollectionUsage } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/check-instagram-collection'
import { loadInstagramCollectionUsage } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/load-instagram-collection-usage'
import { hasConfirmedTopic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/summarize-topic'
import { selectPostsToRead } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-links/select-posts-to-read'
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
      | 'project'
      | 'instagramCollection'
      | 'instagramSession'
      | 'instagramPost'
      | 'instagramAnswer'
    >,
  ) {}

  async execute(payload: Payload): Promise<InstagramCollectionProgress> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    const usage = await loadInstagramCollectionUsage(this.repos, collection.id)

    return {
      collection,
      ...usage,
      posts: await this.countPosts(collection),
    }
  }

  private async countPosts(
    collection: InstagramCollection,
  ): Promise<InstagramCollectionProgress['posts']> {
    const states = await this.repos.instagramPost.listPosts(collection.id)
    const keptStates = states.filter((state) => !this.isDiscarded(state))
    const selected = selectPostsToRead({
      links: await this.repos.instagramSession.listLinks(collection.id),
      profiles: await this.repos.instagramSession.listProfiles(collection.id),
      hashtags: await this.repos.instagramSession.listHashtags(collection.id),
      collectionStartedAt: collection.props.startedAt,
    })
    const savedCodes = new Set(states.map(({ post }) => post.code))

    return {
      total: keptStates.length,
      discarded: states.length - keptStates.length,
      partial: keptStates.filter(({ post }) => Object.keys(post.notMeasured).length > 0).length,
      awaitingRead: selected.filter(({ code }) => !savedCodes.has(code)).length,
    }
  }

  private isDiscarded(state: InstagramPostState): boolean {
    return state.topics.length > 0 && !hasConfirmedTopic(state)
  }
}
