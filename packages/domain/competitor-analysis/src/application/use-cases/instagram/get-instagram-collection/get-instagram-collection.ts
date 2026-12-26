import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import {
  INSTAGRAM_PAGE_LIMITS,
  InstagramCollection,
  InstagramCollectionStatus,
  InstagramStepStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

interface Payload {
  projectId: string
  collectionId: string
}

export type InstagramStepProgress = {
  step: number
  status: InstagramStepStatus
  sessions: number
  missing: { part: string; reason: string }[]
}

export type InstagramPageUsage = { used: number; limit: number }

export type InstagramCollectionProgress = {
  collection: InstagramCollection
  status: InstagramCollectionStatus
  steps: InstagramStepProgress[]
  pages: {
    grok: InstagramPageUsage
    claudeInstagram: InstagramPageUsage
    external: InstagramPageUsage
  }
  posts: { total: number; discarded: number; partial: number; awaitingRead: number }
}

export class GetInstagramCollectionUseCase implements UseCase<
  Payload,
  InstagramCollectionProgress
> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'instagramCollection'>,
  ) {}

  async execute(payload: Payload): Promise<InstagramCollectionProgress> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    return {
      collection,
      status: InstagramCollectionStatus.PARTIAL,
      steps: [this.describeNotStartedStep(1), this.describeNotStartedStep(2)],
      pages: {
        grok: { used: 0, limit: INSTAGRAM_PAGE_LIMITS.grok },
        claudeInstagram: { used: 0, limit: INSTAGRAM_PAGE_LIMITS.claudeInstagram },
        external: { used: 0, limit: INSTAGRAM_PAGE_LIMITS.external },
      },
      posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
    }
  }

  private describeNotStartedStep(step: number): InstagramStepProgress {
    return { step, status: InstagramStepStatus.NOT_STARTED, sessions: 0, missing: [] }
  }
}
