import type { NextFunction, Request, Response } from 'express'
import { GetInstagramPostUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramLibraryPresenter } from '@infra/http/presenters/instagram-library-presenter'
import {
  instagramCollectionRepository,
  instagramCommentReadingRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramPostParamsSchema } from '@infra/http/routes/instagram/post-delivery-schema'

const getInstagramPostUseCase = new GetInstagramPostUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCommentReading: instagramCommentReadingRepository,
})

export async function getInstagramPost(request: Request, response: Response, next: NextFunction) {
  try {
    const params = instagramPostParamsSchema.parse(request.params)
    const post = await getInstagramPostUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      code: params.code,
    })

    return response.status(HttpStatus.OK).json(InstagramLibraryPresenter.toPostWithCommentsHttp(post))
  } catch (error) {
    next(error)
  }
}
