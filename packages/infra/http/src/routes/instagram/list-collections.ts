import type { NextFunction, Request, Response } from 'express'
import { ListInstagramCollectionsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramCollectionPresenter } from '@infra/http/presenters/instagram-collection-presenter'
import {
  instagramAnswerRepository,
  instagramCollectionRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramProjectParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const listInstagramCollectionsUseCase = new ListInstagramCollectionsUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramAnswer: instagramAnswerRepository,
})

export async function listInstagramCollections(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramProjectParamsSchema.parse(request.params)
    const result = await listInstagramCollectionsUseCase.execute({ projectId: params.id })

    return response.status(HttpStatus.OK).json(InstagramCollectionPresenter.toListHttp(result))
  } catch (error) {
    next(error)
  }
}
