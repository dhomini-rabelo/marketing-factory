import type { NextFunction, Request, Response } from 'express'
import { SaveXSynthesisUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xSynthesisBodySchema } from '@infra/http/routes/x/x-synthesis-schema'
import { xRoundParamsSchema } from '@infra/http/routes/x/x-schemas'

const saveXSynthesisUseCase = new SaveXSynthesisUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function saveXSynthesis(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xRoundParamsSchema.parse(request.params)
    const result = await saveXSynthesisUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
      data: xSynthesisBodySchema.parse(request.body ?? {}),
    })

    return response.status(result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK).json({})
  } catch (error) {
    next(error)
  }
}
