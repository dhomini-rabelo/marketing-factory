import type { NextFunction, Request, Response } from 'express'
import { createID } from '@domain/base'
import { SaveYoutubeCollectionUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { YoutubeCollectionPresenter } from '@infra/http/presenters/youtube-collection-presenter'
import {
  competitorRepository,
  projectRepository,
  youtubeCollectionRepository,
} from '@infra/http/repositories'
import { ResearchSchemaError } from '@infra/http/routes/research/research-schema-error'
import {
  youtubeCollectionBodySchema,
  youtubeCollectionParamsSchema,
} from '@infra/http/routes/youtube-research/youtube-collection-schemas'

const saveYoutubeCollectionUseCase = new SaveYoutubeCollectionUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  youtubeCollection: youtubeCollectionRepository,
})

export async function saveYoutubeCollection(request: Request, response: Response, next: NextFunction) {
  try {
    const params = youtubeCollectionParamsSchema.parse(request.params)
    const body = youtubeCollectionBodySchema.safeParse(request.body ?? {})

    if (!body.success) {
      await projectRepository.getOrThrow(createID(params.id))

      throw new ResearchSchemaError(body.error)
    }

    const result = await saveYoutubeCollectionUseCase.execute({ projectId: params.id, document: body.data })
    const status = result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(YoutubeCollectionPresenter.toHttp(result.collection))
  } catch (error) {
    next(error)
  }
}
