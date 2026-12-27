import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramDescribedPost,
  describeInstagramPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/describe-post'
import { countReadComments } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/count-read-comments'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

interface Payload {
  projectId: string
  collectionId: string
  code: string
}

export type InstagramPostCommentReading = Pick<
  InstagramCommentReading,
  'readAt' | 'comments' | 'notMeasured'
> & {
  readCount: number | null
  totalCount: number | null
}

export type InstagramPostWithComments = InstagramDescribedPost & {
  commentReading: InstagramPostCommentReading | null
}

type Response = InstagramPostWithComments

export class GetInstagramPostUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      | 'project'
      | 'instagramCollection'
      | 'instagramSession'
      | 'instagramPost'
      | 'instagramCommentReading'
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

    const reading = await this.repos.instagramCommentReading.find({
      collectionId: collection.id,
      code: payload.code,
    })

    return {
      ...describeInstagramPost({ state, posts, links }),
      commentReading: this.describeCommentReading(reading, state.post.facts.comments),
    }
  }

  private describeCommentReading(
    reading: InstagramCommentReading | null,
    totalCount: number | null,
  ): InstagramPostCommentReading | null {
    if (!reading) {
      return null
    }

    return {
      readAt: reading.readAt,
      comments: reading.comments,
      notMeasured: reading.notMeasured,
      readCount: countReadComments(reading),
      totalCount,
    }
  }
}
