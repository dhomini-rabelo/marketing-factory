import type { NextFunction, Request, Response } from 'express'
import { GetSeoScoreUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { ChannelAnalysisPresenter } from '@infra/http/presenters/channel-analysis-presenter'
import { channelAnalysisRepository, projectRepository } from '@infra/http/repositories'
import { channelProjectParamsSchema } from '@infra/http/routes/channel/channel-schemas'

const getSeoScoreUseCase = new GetSeoScoreUseCase({
  project: projectRepository,
  channelAnalysis: channelAnalysisRepository,
})

export async function getSeoScore(request: Request, response: Response, next: NextFunction) {
  try {
    const seoScore = await getSeoScoreUseCase.execute({
      projectId: channelProjectParamsSchema.parse(request.params).id,
    })

    return response.status(HttpStatus.OK).json({
      seoScore: seoScore ? ChannelAnalysisPresenter.toSeoScoreHttp(seoScore) : null,
    })
  } catch (error) {
    next(error)
  }
}
