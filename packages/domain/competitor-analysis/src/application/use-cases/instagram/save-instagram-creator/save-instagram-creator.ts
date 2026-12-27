import { ID, UseCase, createID } from '@domain/base'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { buildInstagramCreator } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-creator/build-instagram-creator'
import type { InstagramCreatorDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-creator/instagram-creator-delivery'
import { mergeInstagramCreator } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-creator/merge-instagram-creator'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import { validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import {
  validateInstagramCreator,
  validateInstagramCreatorDelivery,
} from '@domain/competitor-analysis/application/validation/instagram-creator'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'

interface Payload {
  projectId: string
  collectionId: string
  handle: string
  delivery: InstagramCreatorDelivery
}

type Response = { creator: InstagramCreator; wasCreated: boolean }

export class SaveInstagramCreatorUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramSession' | 'instagramCreator'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const delivered = buildInstagramCreator({
      collectionId: collection.id,
      handle: normalizeInstagramHandle(payload.handle),
      delivery: payload.delivery,
    })

    validateInstagramCreatorDelivery(delivered)
    await this.validateAccountIsNotCompetitor(collection.id, delivered.handle)

    return this.saveCreator(delivered)
  }

  private async validateAccountIsNotCompetitor(collectionId: ID, handle: string): Promise<void> {
    const profiles = await this.repos.instagramSession.listProfiles(collectionId)
    const isCompetitorAccount = profiles.some(
      (profile) =>
        normalizeInstagramHandle(profile.handle) === handle && profile.competitorId !== null,
    )

    validateFieldIssues([
      isCompetitorAccount
        ? { field: 'handle', code: CompetitorAnalysisErrorCode.COMPETITOR_ACCOUNT_IS_NOT_CREATOR }
        : null,
    ])
  }

  private async saveCreator(delivered: InstagramCreator): Promise<Response> {
    const stored = await this.repos.instagramCreator.find(delivered)
    const { creator, conflictingFields } = mergeInstagramCreator(stored, delivered)

    if (conflictingFields.length > 0) {
      throw new InstagramPartAlreadySavedError(conflictingFields)
    }

    validateInstagramCreator({ creator, delivered })
    await this.repos.instagramCreator.save(creator)

    return { creator, wasCreated: !stored }
  }
}
