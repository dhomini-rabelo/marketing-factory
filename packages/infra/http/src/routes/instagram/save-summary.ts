import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramSummaryUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramSummaryPresenter } from '@infra/http/presenters/instagram-summary-presenter'
import {
  instagramAnswerRepository,
  instagramCollectionRepository,
  instagramCommentReadingRepository,
  instagramCreatorRepository,
  instagramExternalPageRepository,
  instagramPostRepository,
  instagramSessionRepository,
  instagramSummaryRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'
import { instagramSummaryDeliverySchema } from '@infra/http/routes/instagram/summary-delivery-schema'

const saveInstagramSummaryUseCase = new SaveInstagramSummaryUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramAnswer: instagramAnswerRepository,
  instagramSummary: instagramSummaryRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCreator: instagramCreatorRepository,
  instagramExternalPage: instagramExternalPageRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function saveInstagramSummary(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const { summary, wasCreated } = await saveInstagramSummaryUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      delivery: instagramSummaryDeliverySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json({ summary: InstagramSummaryPresenter.toHttp(summary) })
  } catch (error) {
    next(error)
  }
}
