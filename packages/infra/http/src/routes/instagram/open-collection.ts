import type { NextFunction, Request, Response } from 'express'
import { OpenInstagramCollectionUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramCollectionPresenter } from '@infra/http/presenters/instagram-collection-presenter'
import {
  competitorRepository,
  instagramCollectionRepository,
  projectRepository,
} from '@infra/http/repositories'
import {
  instagramCollectionBodySchema,
  instagramProjectParamsSchema,
} from '@infra/http/routes/instagram/instagram-schemas'

const openInstagramCollectionUseCase = new OpenInstagramCollectionUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  instagramCollection: instagramCollectionRepository,
})

export async function openInstagramCollection(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramProjectParamsSchema.parse(request.params)
    const { collection, wasCreated } = await openInstagramCollectionUseCase.execute({
      projectId: params.id,
      ...instagramCollectionBodySchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramCollectionPresenter.toHttp(collection))
  } catch (error) {
    next(error)
  }
}
