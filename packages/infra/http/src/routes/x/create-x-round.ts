import type { NextFunction, Request, Response } from 'express'
import { CreateXRoundUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { XRoundPresenter } from '@infra/http/presenters/x-round-presenter'
import { competitorRepository, projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xProjectParamsSchema, xRoundBodySchema } from '@infra/http/routes/x/x-schemas'

const createXRoundUseCase = new CreateXRoundUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  xRound: xRoundRepository,
})

export async function createXRound(request: Request, response: Response, next: NextFunction) {
  try {
    const params = xProjectParamsSchema.parse(request.params)
    const round = await createXRoundUseCase.execute({
      projectId: params.id,
      ...xRoundBodySchema.parse(request.body ?? {}),
    })

    return response.status(HttpStatus.CREATED).json(XRoundPresenter.toIdHttp(round))
  } catch (error) {
    next(error)
  }
}
