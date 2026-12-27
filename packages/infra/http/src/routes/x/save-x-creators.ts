import type { NextFunction, Request, Response } from 'express'
import { SaveXCreatorsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xCreatorsBodySchema } from '@infra/http/routes/x/x-creators-schema'
import { xRoundParamsSchema } from '@infra/http/routes/x/x-schemas'

const saveXCreatorsUseCase = new SaveXCreatorsUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function saveXCreators(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xRoundParamsSchema.parse(request.params)
    const result = await saveXCreatorsUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
      data: xCreatorsBodySchema.parse(request.body ?? {}),
    })

    return response.status(result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK).json({})
  } catch (error) {
    next(error)
  }
}
