import type { NextFunction, Request, Response } from 'express'
import { z } from 'zod'
import { GetInstagramBrandSheetUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramBrandSheetPresenter } from '@infra/http/presenters/instagram-brand-sheet-presenter'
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

const brandSheetParamsSchema = instagramCollectionParamsSchema.extend({
  competitorId: z.string(),
})

const getInstagramBrandSheetUseCase = new GetInstagramBrandSheetUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCommentReading: instagramCommentReadingRepository,
  instagramExternalPage: instagramExternalPageRepository,
})

export async function getInstagramBrandSheet(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = brandSheetParamsSchema.parse(request.params)
    const { sheet } = await getInstagramBrandSheetUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      competitorId: params.competitorId,
    })

    return response.status(HttpStatus.OK).json(InstagramBrandSheetPresenter.toHttp(sheet))
  } catch (error) {
    next(error)
  }
}
