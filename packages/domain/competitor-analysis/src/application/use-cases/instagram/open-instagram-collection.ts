import { ID, UseCase, createID } from '@domain/base'
import { InstagramCollectionAlreadyOpenError } from '@domain/competitor-analysis/application/errors/instagram-collection-already-open-error'
import { NoActiveCompetitorsError } from '@domain/competitor-analysis/application/errors/no-active-competitors-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { CompetitorApproval } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  InstagramCollection,
  InstagramOpenedBy,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { getNow } from '@modules/utils'

interface Payload {
  projectId: string
  startedAt: string
  openedBy: string
  startNew?: boolean
}

type Response = { collection: InstagramCollection; wasCreated: boolean }

export class OpenInstagramCollectionUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'competitor' | 'instagramCollection'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)
    const startedAt = new Date(payload.startedAt)

    await this.repos.project.getOrThrow(projectId)

    const collections = await this.repos.instagramCollection.listCollections(projectId)
    const sameDate = collections.find(
      (collection) => collection.props.startedAt.getTime() === startedAt.getTime(),
    )

    if (sameDate) {
      return { collection: sameDate, wasCreated: false }
    }

    await this.assertHasActiveCompetitors(projectId)

    if (!payload.startNew) {
      await this.assertNoOpenCollection(projectId)
    }

    const collection = await this.repos.instagramCollection.createCollection(
      InstagramCollection.create({
        projectId,
        startedAt,
        stepOneStartedAt: null,
        openedBy: payload.openedBy as InstagramOpenedBy,
        createdAt: getNow(),
      }),
    )

    return { collection, wasCreated: true }
  }

  private async assertHasActiveCompetitors(projectId: ID): Promise<void> {
    const approval = await this.repos.competitor.getApproval(projectId)
    const competitors = await this.repos.competitor.listByProject(projectId)
    const hasActiveCompetitor = competitors.some((competitor) => !competitor.props.incorrect)

    if (approval !== CompetitorApproval.APPROVED || !hasActiveCompetitor) {
      throw new NoActiveCompetitorsError()
    }
  }

  private async assertNoOpenCollection(projectId: ID): Promise<void> {
    const latest = await this.repos.instagramCollection.findCollection({ projectId })

    if (latest) {
      throw new InstagramCollectionAlreadyOpenError(latest.id.toValue())
    }
  }
}
