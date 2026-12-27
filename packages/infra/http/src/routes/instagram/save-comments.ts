import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramCommentsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramCommentReadingPresenter } from '@infra/http/presenters/instagram-comment-reading-presenter'
import {
  instagramCollectionRepository,
  instagramCommentReadingRepository,
  instagramPostRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCommentsDeliverySchema } from '@infra/http/routes/instagram/comments-delivery-schema'
import { instagramPostParamsSchema } from '@infra/http/routes/instagram/post-delivery-schema'

const saveInstagramCommentsUseCase = new SaveInstagramCommentsUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramPost: instagramPostRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function saveInstagramComments(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramPostParamsSchema.parse(request.params)
    const { reading, wasCreated } = await saveInstagramCommentsUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      code: params.code,
      delivery: instagramCommentsDeliverySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramCommentReadingPresenter.toHttp(reading))
  } catch (error) {
    next(error)
  }
}
