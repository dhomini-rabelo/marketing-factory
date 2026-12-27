import type { NextFunction, Request, Response } from 'express'
import { ListInstagramCreatorsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramCreatorPresenter } from '@infra/http/presenters/instagram-creator-presenter'
import {
  instagramCollectionRepository,
  instagramCreatorRepository,
  instagramPostRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const listInstagramCreatorsUseCase = new ListInstagramCreatorsUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
  instagramPost: instagramPostRepository,
  instagramCreator: instagramCreatorRepository,
})

export async function listInstagramCreators(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const listing = await listInstagramCreatorsUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json({
      collectionId: listing.collectionId.toValue(),
      creators: listing.creators.map((creator) =>
        InstagramCreatorPresenter.toListItemHttp(creator),
      ),
      summary: listing.summary,
    })
  } catch (error) {
    next(error)
  }
}
