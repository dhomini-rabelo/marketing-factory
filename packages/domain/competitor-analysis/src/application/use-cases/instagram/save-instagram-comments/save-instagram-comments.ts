import { DangerErrors, DomainError, ID, UseCase, createID } from '@domain/base'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { buildInstagramCommentReading } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-comments/build-instagram-comment-reading'
import type { InstagramCommentsDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-comments/instagram-comments-delivery'
import { mergeInstagramCommentReading } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-comments/merge-instagram-comment-reading'
import {
  validateInstagramCommentReading,
  validateInstagramCommentReadingDelivery,
} from '@domain/competitor-analysis/application/validation/instagram-comment-reading'
import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'

interface Payload {
  projectId: string
  collectionId: string
  code: string
  delivery: InstagramCommentsDelivery
}

type Response = { reading: InstagramCommentReading; wasCreated: boolean }

export class SaveInstagramCommentsUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramPost' | 'instagramCommentReading'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    await this.validatePostIsSaved(collection.id, payload.code)

    const delivered = buildInstagramCommentReading({
      collectionId: collection.id,
      code: payload.code,
      delivery: payload.delivery,
    })

    validateInstagramCommentReadingDelivery(delivered)

    return this.saveReading(delivered)
  }

  private async validatePostIsSaved(collectionId: ID, code: string): Promise<void> {
    const post = await this.repos.instagramPost.findPost({ collectionId, code })

    if (!post) {
      throw new DomainError({
        code: 'INSTAGRAM_POST_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
      })
    }
  }

  private async saveReading(delivered: InstagramCommentReading): Promise<Response> {
    const stored = await this.repos.instagramCommentReading.find(delivered)
    const { reading, conflictingFields } = mergeInstagramCommentReading(stored, delivered)

    if (conflictingFields.length > 0) {
      throw new InstagramPartAlreadySavedError(conflictingFields)
    }

    validateInstagramCommentReading({ reading, delivered })
    await this.repos.instagramCommentReading.save(reading)

    return { reading, wasCreated: !stored }
  }
}
