import type { NextFunction, Request, Response } from 'express'
import { GetXIndicatorsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { XRoundPresenter } from '@infra/http/presenters/x-round-presenter'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xRoundParamsSchema } from '@infra/http/routes/x/x-schemas'

const getXIndicatorsUseCase = new GetXIndicatorsUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function getXIndicators(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xRoundParamsSchema.parse(request.params)
    const result = await getXIndicatorsUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
    })

    return response.status(HttpStatus.OK).json(XRoundPresenter.toIndicatorsHttp(result))
  } catch (error) {
    next(error)
  }
}
