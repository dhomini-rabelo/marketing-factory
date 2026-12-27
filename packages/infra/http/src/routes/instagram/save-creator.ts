import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramCreatorUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramCreatorPresenter } from '@infra/http/presenters/instagram-creator-presenter'
import {
  instagramCollectionRepository,
  instagramCreatorRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import {
  instagramCreatorDeliverySchema,
  instagramCreatorParamsSchema,
} from '@infra/http/routes/instagram/creator-delivery-schema'

const saveInstagramCreatorUseCase = new SaveInstagramCreatorUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramCreator: instagramCreatorRepository,
})

export async function saveInstagramCreator(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCreatorParamsSchema.parse(request.params)
    const { creator, wasCreated } = await saveInstagramCreatorUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      handle: params.handle,
      delivery: instagramCreatorDeliverySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramCreatorPresenter.toHttp(creator))
  } catch (error) {
    next(error)
  }
}
