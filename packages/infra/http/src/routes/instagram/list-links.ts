import type { NextFunction, Request, Response } from 'express'
import { ListInstagramLinksUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramLinksPresenter } from '@infra/http/presenters/instagram-links-presenter'
import {
  instagramCollectionRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const listInstagramLinksUseCase = new ListInstagramLinksUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
})

export async function listInstagramLinks(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const collected = await listInstagramLinksUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json(InstagramLinksPresenter.toHttp(collected))
  } catch (error) {
    next(error)
  }
}
