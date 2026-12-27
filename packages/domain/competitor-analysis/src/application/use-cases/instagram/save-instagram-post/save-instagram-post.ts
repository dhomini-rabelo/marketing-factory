import { ID, UseCase, createID } from '@domain/base'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { buildInstagramPost } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/build-instagram-post'
import type { InstagramPostDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/instagram-post-delivery'
import {
  mergeInstagramPost,
  mergeInstagramPostTopics,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/merge-instagram-post'
import { readPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
import { validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkPersonHandlesInSubjects,
  checkRepeatedTopics,
  validateInstagramPost,
} from '@domain/competitor-analysis/application/validation/instagram-post'

interface Payload {
  projectId: string
  collectionId: string
  code: string
  delivery: InstagramPostDelivery
}

type Response = InstagramPostState & { wasCreated: boolean }

export class SaveInstagramPostUseCase implements UseCase<Payload, Response> {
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

    this.checkDelivery(payload)

    return this.saveDelivery(collection.id, payload)
  }

  private checkDelivery({ code, delivery }: Payload): void {
    const isSamePost = readPostCode(delivery.link)?.code === code

    validateFieldIssues([
      isSamePost ? null : { field: 'link', code: CompetitorAnalysisErrorCode.INVALID_URL },
      ...checkRepeatedTopics(delivery.topics ?? []),
      ...checkPersonHandlesInSubjects(delivery.claudeReading?.narrowSubjects ?? []),
    ])
  }

  private async saveDelivery(
    collectionId: ID,
    { code, delivery }: Payload,
  ): Promise<Response> {
    const stored = await this.repos.instagramPost.findPost({ collectionId, code })
    const delivered = buildInstagramPost({ collectionId, code, delivery })
    const merged = this.mergeState(stored, delivered, delivery)
    const isCompetitorAccount = await this.isCompetitorAccount(collectionId, merged.post.account)

    validateInstagramPost({ ...merged, delivered, isCompetitorAccount })
    await this.repos.instagramPost.savePost(merged)

    return { ...merged, wasCreated: !stored }
  }

  private mergeState(
    stored: InstagramPostState | null,
    delivered: InstagramPostState['post'],
    delivery: InstagramPostDelivery,
  ): InstagramPostState {
    const post = mergeInstagramPost(stored?.post ?? null, delivered)
    const topics = mergeInstagramPostTopics({
      stored: stored?.topics ?? [],
      delivered: delivery.topics ?? [],
      post: post.post,
    })
    const conflictingFields = [...post.conflictingFields, ...topics.conflictingFields]

    if (conflictingFields.length > 0) {
      throw new InstagramPartAlreadySavedError(conflictingFields)
    }

    return { post: post.post, topics: topics.topics }
  }

  private async isCompetitorAccount(collectionId: ID, account: string | null): Promise<boolean> {
    const profiles = await this.repos.instagramSession.listProfiles(collectionId)

    return profiles.some(
      (profile) =>
        normalizeInstagramHandle(profile.handle) === account && profile.competitorId !== null,
    )
  }
}
