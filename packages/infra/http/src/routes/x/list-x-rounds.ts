import type { NextFunction, Request, Response } from 'express'
import { ListXRoundsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { XRoundPresenter } from '@infra/http/presenters/x-round-presenter'
import { projectRepository, xRoundRepository } from '@infra/http/repositories'
import { xProjectParamsSchema } from '@infra/http/routes/x/x-schemas'

const listXRoundsUseCase = new ListXRoundsUseCase({
  project: projectRepository,
  xRound: xRoundRepository,
})

export async function listXRounds(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await listXRoundsUseCase.execute({
      projectId: xProjectParamsSchema.parse(request.params).id,
    })

    return response.status(HttpStatus.OK).json(XRoundPresenter.toListHttp(result))
  } catch (error) {
    next(error)
  }
}
