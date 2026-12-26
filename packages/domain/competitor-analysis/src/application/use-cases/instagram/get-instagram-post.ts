import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramDescribedPost,
  describeInstagramPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/describe-post'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'

interface Payload {
  projectId: string
  collectionId: string
  code: string
}

type Response = InstagramDescribedPost

export class GetInstagramPostUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramSession' | 'instagramPost'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const posts = await this.repos.instagramPost.listPosts(collection.id)
    const state = posts.find(({ post }) => post.code === payload.code)

    if (!state) {
      throw new DomainError({
        code: 'INSTAGRAM_POST_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
      })
    }

    const links = await this.repos.instagramSession.listLinks(collection.id)

    return describeInstagramPost({ state, posts, links })
  }
}
