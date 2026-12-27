import type { NextFunction, Request, Response } from 'express'
import { ListInstagramExternalPagesUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramExternalPagePresenter } from '@infra/http/presenters/instagram-external-page-presenter'
import {
  instagramCollectionRepository,
  instagramExternalPageRepository,
  projectRepository,
} from '@infra/http/repositories'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'

const listInstagramExternalPagesUseCase = new ListInstagramExternalPagesUseCase({
  project: projectRepository,
  instagramCollection: instagramCollectionRepository,
  instagramExternalPage: instagramExternalPageRepository,
})

export async function listInstagramExternalPages(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramCollectionParamsSchema.parse(request.params)
    const { pages } = await listInstagramExternalPagesUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
    })

    return response.status(HttpStatus.OK).json({
      collectionId: params.collectionId,
      pages: pages.map((page) => InstagramExternalPagePresenter.toHttp(page)),
    })
  } catch (error) {
    next(error)
  }
}
