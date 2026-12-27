import type { NextFunction, Request, Response } from 'express'
import { GetInstagramLibraryUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramLibraryPresenter } from '@infra/http/presenters/instagram-library-presenter'
import {
  instagramCollectionRepository,
  instagramCommentReadingRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const getInstagramLibraryUseCase = new GetInstagramLibraryUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function getInstagramLibrary(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const library = await getInstagramLibraryUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json(InstagramLibraryPresenter.toHttp(library))
  } catch (error) {
    next(error)
  }
}
