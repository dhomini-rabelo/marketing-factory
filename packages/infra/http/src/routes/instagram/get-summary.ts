import type { NextFunction, Request, Response } from 'express'
import { GetInstagramSummaryUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramSummaryPresenter } from '@infra/http/presenters/instagram-summary-presenter'
import {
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

const getInstagramSummaryUseCase = new GetInstagramSummaryUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSummary: instagramSummaryRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCreator: instagramCreatorRepository,
  instagramExternalPage: instagramExternalPageRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function getInstagramSummary(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const { summary } = await getInstagramSummaryUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json({
      summary: summary && InstagramSummaryPresenter.toHttp(summary),
    })
  } catch (error) {
    next(error)
  }
}
