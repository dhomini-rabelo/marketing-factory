import type { NextFunction, Request, Response } from 'express'
import { ListTiktokRoundsUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { TiktokRoundPresenter } from '@infra/http/presenters/tiktok-round-presenter'
import { projectRepository, tiktokRoundRepository } from '@infra/http/repositories'
import { tiktokProjectParamsSchema } from '@infra/http/routes/tiktok/tiktok-round-schemas'

const listTiktokRoundsUseCase = new ListTiktokRoundsUseCase({
  project: projectRepository,
  tiktokRound: tiktokRoundRepository,
})

export async function listTiktokRounds(request: Request, response: Response, next: NextFunction) {
  try {
    const result = await listTiktokRoundsUseCase.execute({
      projectId: tiktokProjectParamsSchema.parse(request.params).id,
    })

    return response.status(HttpStatus.OK).json(TiktokRoundPresenter.toListHttp(result))
  } catch (error) {
    next(error)
  }
}
