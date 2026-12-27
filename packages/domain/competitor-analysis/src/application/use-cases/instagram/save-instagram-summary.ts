import { ID, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramResolvedSummary,
  resolveInstagramSummary,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-summary'
import {
  InstagramMaterialRepos,
  loadInstagramMaterial,
} from '@domain/competitor-analysis/application/use-cases/instagram/load-instagram-material'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { removeRepeated } from '@domain/competitor-analysis/application/utils/remove-repeated'
import { validateInstagramSummary } from '@domain/competitor-analysis/application/validation/instagram-summary'
import { InstagramAnswerState } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import type { InstagramSummary } from '@domain/competitor-analysis/enterprise/entities/instagram-summary'

export type InstagramSummaryDelivery = Omit<InstagramSummary, 'collectionId' | 'updatedAt'>

interface Payload {
  projectId: string
  collectionId: string
  delivery: InstagramSummaryDelivery
}

type Response = { summary: InstagramResolvedSummary; wasCreated: boolean }

export class SaveInstagramSummaryUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: InstagramMaterialRepos &
      Pick<
        CompetitorAnalysisRepos,
        'project' | 'instagramCollection' | 'instagramAnswer' | 'instagramSummary'
      >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const summary = buildSummary(collection.id, payload.delivery)
    const material = await loadInstagramMaterial(this.repos, collection.id)
    const answers = await this.repos.instagramAnswer.list(collection.id)

    validateInstagramSummary({
      summary,
      material,
      answeredQuestionIds: answers
        .filter((answer) => answer.state !== InstagramAnswerState.UNANSWERED)
        .map((answer) => answer.questionId),
    })

    const stored = await this.repos.instagramSummary.find(collection.id)

    await this.repos.instagramSummary.save(summary)

    return { summary: resolveInstagramSummary(summary, material), wasCreated: stored === null }
  }
}

function buildSummary(collectionId: ID, delivery: InstagramSummaryDelivery): InstagramSummary {
  return {
    ...delivery,
    collectionId,
    updatedAt: new Date(),
    questionIds: removeRepeated(delivery.questionIds),
    findings: delivery.findings.map((finding) => ({
      ...finding,
      postCodes: removeRepeated(finding.postCodes),
    })),
  }
}
