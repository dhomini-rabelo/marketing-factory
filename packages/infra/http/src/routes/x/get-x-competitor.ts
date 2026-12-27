import type { NextFunction, Request, Response } from 'express'
import { GetXCompetitorUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { XRoundPresenter } from '@infra/http/presenters/x-round-presenter'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xCompetitorParamsSchema } from '@infra/http/routes/x/x-schemas'

const getXCompetitorUseCase = new GetXCompetitorUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function getXCompetitor(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xCompetitorParamsSchema.parse(request.params)
    const competitor = await getXCompetitorUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
      name: params.name,
    })

    return response.status(HttpStatus.OK).json(XRoundPresenter.toCompetitorHttp(competitor))
  } catch (error) {
    next(error)
  }
}
