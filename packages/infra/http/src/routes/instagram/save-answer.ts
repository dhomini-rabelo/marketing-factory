import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramAnswerUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramAnswerPresenter } from '@infra/http/presenters/instagram-answer-presenter'
import {
  instagramAnswerRepository,
  instagramCollectionRepository,
  instagramCommentReadingRepository,
  instagramCreatorRepository,
  instagramExternalPageRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramAnswerDeliverySchema } from '@infra/http/routes/instagram/answer-delivery-schema'
import { instagramAnswerParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const saveInstagramAnswerUseCase = new SaveInstagramAnswerUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramAnswer: instagramAnswerRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCreator: instagramCreatorRepository,
  instagramExternalPage: instagramExternalPageRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function saveInstagramAnswer(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramAnswerParamsSchema.parse(request.params)
    const { answer, wasCreated } = await saveInstagramAnswerUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      questionId: params.questionId,
      delivery: instagramAnswerDeliverySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramAnswerPresenter.toHttp(answer))
  } catch (error) {
    next(error)
  }
}
