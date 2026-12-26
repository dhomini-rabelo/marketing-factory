import type { NextFunction, Request, Response } from 'express'
import { createID } from '@domain/base'
import { SaveYoutubeResearchUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { YoutubeResearchPresenter } from '@infra/http/presenters/youtube-research-presenter'
import { projectRepository, youtubeResearchRepository } from '@infra/http/repositories'
import {
  youtubeResearchBodySchema,
  youtubeResearchParamsSchema,
} from '@infra/http/routes/youtube-research/youtube-research-schemas'

const saveYoutubeResearchUseCase = new SaveYoutubeResearchUseCase({
  project: projectRepository,
  youtubeResearch: youtubeResearchRepository,
})

export async function saveYoutubeResearch(request: Request, response: Response, next: NextFunction) {
  try {
    const params = youtubeResearchParamsSchema.parse(request.params)
    const body = youtubeResearchBodySchema.safeParse(request.body ?? {})

    if (!body.success) {
      await projectRepository.getOrThrow(createID(params.id))

      throw body.error
    }

    const result = await saveYoutubeResearchUseCase.execute({ projectId: params.id, document: body.data })
    const status = result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(YoutubeResearchPresenter.toHttp(result.research))
  } catch (error) {
    next(error)
  }
}
