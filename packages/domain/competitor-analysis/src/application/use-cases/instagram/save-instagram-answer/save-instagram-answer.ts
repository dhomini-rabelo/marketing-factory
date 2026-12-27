import { UseCase, createID } from '@domain/base'
import { InstagramAnswerAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-answer-already-saved-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramResolvedAnswer,
  resolveInstagramAnswer,
} from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-answers/resolve-instagram-answer'
import {
  InstagramMaterialRepos,
  loadInstagramMaterial,
} from '@domain/competitor-analysis/application/use-cases/instagram/load-instagram-material'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { buildInstagramAnswer } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-answer/build-instagram-answer'
import type { InstagramAnswerDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-answer/instagram-answer-delivery'
import {
  validateInstagramAnswer,
  validateInstagramQuestionId,
} from '@domain/competitor-analysis/application/validation/instagram-answer'
import {
  InstagramAnswer,
  InstagramAnswerState,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

interface Payload {
  projectId: string
  collectionId: string
  questionId: string
  delivery: InstagramAnswerDelivery
}

type Response = { answer: InstagramResolvedAnswer; wasCreated: boolean }

export class SaveInstagramAnswerUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: InstagramMaterialRepos &
      Pick<CompetitorAnalysisRepos, 'project' | 'instagramCollection' | 'instagramAnswer'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    validateInstagramQuestionId(payload.questionId)

    const answer = buildInstagramAnswer({
      collectionId: collection.id,
      questionId: payload.questionId,
      delivery: payload.delivery,
    })
    const material = await loadInstagramMaterial(this.repos, collection.id)

    validateInstagramAnswer({ answer, material })

    const { wasCreated } = await this.saveAnswer(answer)

    return { answer: resolveInstagramAnswer(answer, material), wasCreated }
  }

  private async saveAnswer(answer: InstagramAnswer): Promise<{ wasCreated: boolean }> {
    const stored = await this.repos.instagramAnswer.find(answer)
    const erasesConclusion =
      stored !== null &&
      stored.state !== InstagramAnswerState.UNANSWERED &&
      answer.state === InstagramAnswerState.UNANSWERED

    if (erasesConclusion) {
      throw new InstagramAnswerAlreadySavedError(answer.questionId)
    }

    await this.repos.instagramAnswer.save(answer)

    return { wasCreated: stored === null }
  }
}
