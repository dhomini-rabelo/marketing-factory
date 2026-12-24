import type { NextFunction, Request, Response } from 'express'
import { GetXRoundUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { XRoundPresenter } from '@infra/http/presenters/x-round-presenter'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { parseXRoundInclude } from '@infra/http/routes/x/parse-x-round-include'
import { xRoundParamsSchema, xRoundQuerySchema } from '@infra/http/routes/x/x-schemas'

const getXRoundUseCase = new GetXRoundUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function getXRound(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xRoundParamsSchema.parse(request.params)
    const sections = parseXRoundInclude(xRoundQuerySchema.parse(request.query).include)
    const result = await getXRoundUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
    })

    return response.status(HttpStatus.OK).json(XRoundPresenter.toHttp(result, sections))
  } catch (error) {
    next(error)
  }
}
