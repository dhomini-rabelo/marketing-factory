import type { NextFunction, Request, Response } from 'express'
import { CreateTiktokRoundUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { TiktokRoundPresenter } from '@infra/http/presenters/tiktok-round-presenter'
import { projectRepository, tiktokRoundRepository } from '@infra/http/repositories'
import {
  tiktokProjectParamsSchema,
  tiktokRoundBodySchema,
} from '@infra/http/routes/tiktok/tiktok-round-schemas'

const createTiktokRoundUseCase = new CreateTiktokRoundUseCase({
  project: projectRepository,
  tiktokRound: tiktokRoundRepository,
})

export async function createTiktokRound(request: Request, response: Response, next: NextFunction) {
  try {
    const params = tiktokProjectParamsSchema.parse(request.params)
    const round = await createTiktokRoundUseCase.execute({
      projectId: params.id,
      data: tiktokRoundBodySchema.parse(request.body ?? {}),
    })

    return response.status(HttpStatus.CREATED).json(TiktokRoundPresenter.toIdHttp(round))
  } catch (error) {
    next(error)
  }
}
