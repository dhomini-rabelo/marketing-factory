import type { NextFunction, Request, Response } from 'express'
import { GetYoutubeCollectionUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { YoutubeCollectionPresenter } from '@infra/http/presenters/youtube-collection-presenter'
import { projectRepository, youtubeCollectionRepository } from '@infra/http/repositories'
import { youtubeCollectionParamsSchema } from '@infra/http/routes/youtube-research/youtube-collection-schemas'

const getYoutubeCollectionUseCase = new GetYoutubeCollectionUseCase({
  project: projectRepository,
  youtubeCollection: youtubeCollectionRepository,
})

export async function getYoutubeCollection(request: Request, response: Response, next: NextFunction) {
  try {
    const params = youtubeCollectionParamsSchema.parse(request.params)
    const collection = await getYoutubeCollectionUseCase.execute({ projectId: params.id })

    return response.status(HttpStatus.OK).json(YoutubeCollectionPresenter.toHttp(collection))
  } catch (error) {
    next(error)
  }
}
