import type { NextFunction, Request, Response } from 'express'
import { SaveXCategoryUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xCategoryBodySchema } from '@infra/http/routes/x/x-category-schema'
import { xRoundParamsSchema } from '@infra/http/routes/x/x-schemas'

const saveXCategoryUseCase = new SaveXCategoryUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function saveXCategory(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xRoundParamsSchema.parse(request.params)
    const result = await saveXCategoryUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
      data: xCategoryBodySchema.parse(request.body ?? {}),
    })

    return response.status(result.wasCreated ? HttpStatus.CREATED : HttpStatus.OK).json({})
  } catch (error) {
    next(error)
  }
}
