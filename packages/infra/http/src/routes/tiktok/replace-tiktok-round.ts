import type { NextFunction, Request, Response } from 'express'
import { ReplaceTiktokRoundUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { TiktokRoundPresenter } from '@infra/http/presenters/tiktok-round-presenter'
import { projectRepository, tiktokRoundRepository } from '@infra/http/repositories'
import { parseTiktokRoundBody } from '@infra/http/routes/tiktok/parse-tiktok-round-body'
import { tiktokRoundParamsSchema } from '@infra/http/routes/tiktok/tiktok-round-schemas'

const replaceTiktokRoundUseCase = new ReplaceTiktokRoundUseCase({
  project: projectRepository,
  tiktokRound: tiktokRoundRepository,
})

export async function replaceTiktokRound(request: Request, response: Response, next: NextFunction) {
  try {
    const params = tiktokRoundParamsSchema.parse(request.params)
    const round = await replaceTiktokRoundUseCase.execute({
      projectId: params.id,
      roundId: params.roundId,
      data: parseTiktokRoundBody(request.body ?? {}),
    })

    return response.status(HttpStatus.OK).json(TiktokRoundPresenter.toIdHttp(round))
  } catch (error) {
    next(error)
  }
}
