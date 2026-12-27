import type { NextFunction, Request, Response } from 'express'
import { GetInstagramCollectionUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramCollectionPresenter } from '@infra/http/presenters/instagram-collection-presenter'
import {
  instagramAnswerRepository,
  instagramCollectionRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const getInstagramCollectionUseCase = new GetInstagramCollectionUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramAnswer: instagramAnswerRepository,
})

export async function getInstagramCollection(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const progress = await getInstagramCollectionUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response
      .status(HttpStatus.OK)
      .json(InstagramCollectionPresenter.toProgressHttp(progress))
  } catch (error) {
    next(error)
  }
}
