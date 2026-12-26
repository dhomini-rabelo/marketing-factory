import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramPostUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramPostPresenter } from '@infra/http/presenters/instagram-post-presenter'
import {
  instagramCollectionRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import {
  instagramPostDeliverySchema,
  instagramPostParamsSchema,
} from '@infra/http/routes/instagram/post-delivery-schema'

const saveInstagramPostUseCase = new SaveInstagramPostUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
})

export async function saveInstagramPost(request: Request, response: Response, next: NextFunction) {
  try {
    const params = instagramPostParamsSchema.parse(request.params)
    const { wasCreated, ...state } = await saveInstagramPostUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      code: params.code,
      delivery: instagramPostDeliverySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramPostPresenter.toHttp(state))
  } catch (error) {
    next(error)
  }
}
