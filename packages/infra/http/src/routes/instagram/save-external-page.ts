import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramExternalPageUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramExternalPagePresenter } from '@infra/http/presenters/instagram-external-page-presenter'
import {
  competitorRepository,
  instagramCollectionRepository,
  instagramExternalPageRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramExternalPageDeliverySchema } from '@infra/http/routes/instagram/external-page-delivery-schema'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const saveInstagramExternalPageUseCase = new SaveInstagramExternalPageUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  instagramCollection: instagramCollectionRepository,
  instagramExternalPage: instagramExternalPageRepository,
})

export async function saveInstagramExternalPage(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const { page, wasCreated } = await saveInstagramExternalPageUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      delivery: instagramExternalPageDeliverySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramExternalPagePresenter.toHttp(page))
  } catch (error) {
    next(error)
  }
}
