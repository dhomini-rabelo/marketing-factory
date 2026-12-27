import type { NextFunction, Request, Response } from 'express'
import { GetTiktokRoundUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { TiktokRoundPresenter } from '@infra/http/presenters/tiktok-round-presenter'
import { projectRepository, tiktokRoundRepository } from '@infra/http/repositories'
import { tiktokRoundParamsSchema } from '@infra/http/routes/tiktok/tiktok-round-schemas'

const getTiktokRoundUseCase = new GetTiktokRoundUseCase({
  project: projectRepository,
  tiktokRound: tiktokRoundRepository,
})

export async function getTiktokRound(request: Request, response: Response, next: NextFunction) {
  try {
    const params = tiktokRoundParamsSchema.parse(request.params)
    const round = await getTiktokRoundUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
    })

    return response.status(HttpStatus.OK).json(TiktokRoundPresenter.toHttp(round))
  } catch (error) {
    next(error)
  }
}
