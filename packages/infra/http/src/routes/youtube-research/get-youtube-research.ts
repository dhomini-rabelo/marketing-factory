import type { NextFunction, Request, Response } from 'express'
import { GetYoutubeResearchUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { YoutubeResearchPresenter } from '@infra/http/presenters/youtube-research-presenter'
import { projectRepository, youtubeResearchRepository } from '@infra/http/repositories'
import { youtubeResearchParamsSchema } from '@infra/http/routes/youtube-research/youtube-research-schemas'

const getYoutubeResearchUseCase = new GetYoutubeResearchUseCase({
  project: projectRepository,
  youtubeResearch: youtubeResearchRepository,
})

export async function getYoutubeResearch(request: Request, response: Response, next: NextFunction) {
  try {
    const params = youtubeResearchParamsSchema.parse(request.params)
    const research = await getYoutubeResearchUseCase.execute({ projectId: params.id })

    return response.status(HttpStatus.OK).json(YoutubeResearchPresenter.toHttp(research))
  } catch (error) {
    next(error)
  }
}
