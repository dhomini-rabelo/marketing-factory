import type { NextFunction, Request, Response } from 'express'
import { GetInstagramComparisonsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramComparisonsPresenter } from '@infra/http/presenters/instagram-comparisons-presenter'
import {
  competitorRepository,
  instagramCollectionRepository,
  instagramCommentReadingRepository,
  instagramExternalPageRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const getInstagramComparisonsUseCase = new GetInstagramComparisonsUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCommentReading: instagramCommentReadingRepository,
  instagramExternalPage: instagramExternalPageRepository,
})

export async function getInstagramComparisons(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const { comparisons } = await getInstagramComparisonsUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json(InstagramComparisonsPresenter.toHttp(comparisons))
  } catch (error) {
    next(error)
  }
}
