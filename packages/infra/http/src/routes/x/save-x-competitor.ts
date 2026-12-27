import type { NextFunction, Request, Response } from 'express'
import { SaveXCompetitorUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xCompetitorBodySchema } from '@infra/http/routes/x/x-competitor-schema'
import { xCompetitorParamsSchema } from '@infra/http/routes/x/x-schemas'

const saveXCompetitorUseCase = new SaveXCompetitorUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function saveXCompetitor(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xCompetitorParamsSchema.parse(request.params)
    const result = await saveXCompetitorUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
      name: params.name,
      data: xCompetitorBodySchema.parse(request.body ?? {}),
    })

    return response.status(result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK).json({})
  } catch (error) {
    next(error)
  }
}
