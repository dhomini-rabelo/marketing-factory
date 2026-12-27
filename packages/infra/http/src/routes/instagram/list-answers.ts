import type { NextFunction, Request, Response } from 'express'
import { ListInstagramAnswersUseCase } from '@domain/competitor-analysis'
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
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const listInstagramAnswersUseCase = new ListInstagramAnswersUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramAnswer: instagramAnswerRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCreator: instagramCreatorRepository,
  instagramExternalPage: instagramExternalPageRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function listInstagramAnswers(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const { answers } = await listInstagramAnswersUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json({
      answers: answers.map((answer) => InstagramAnswerPresenter.toHttp(answer)),
    })
  } catch (error) {
    next(error)
  }
}
