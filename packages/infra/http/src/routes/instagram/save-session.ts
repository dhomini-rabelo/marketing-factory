import type { NextFunction, Request, Response } from 'express'
import { SaveInstagramSessionUseCase } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import { InstagramSessionPresenter } from '@infra/http/presenters/instagram-session-presenter'
import {
  competitorRepository,
  instagramCollectionRepository,
  instagramSessionRepository,
  projectRepository,
} from '@infra/http/repositories'
import {
  instagramSessionBlockSchema,
  instagramSessionParamsSchema,
} from '@infra/http/routes/instagram/session-block-schema'

const saveInstagramSessionUseCase = new SaveInstagramSessionUseCase({
  project: projectRepository,
  competitor: competitorRepository,
  instagramCollection: instagramCollectionRepository,
  instagramSession: instagramSessionRepository,
})

export async function saveInstagramSession(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const params = instagramSessionParamsSchema.parse(request.params)
    const { session, wasCreated } = await saveInstagramSessionUseCase.execute({
      projectId: params.id,
      collectionId: params.collectionId,
      step: params.step,
      number: params.number,
      block: instagramSessionBlockSchema.parse(request.body ?? {}),
    })
    const status = wasCreated ? HttpStatus.CREATED : HttpStatus.OK

    return response.status(status).json(InstagramSessionPresenter.toHttp(session))
  } catch (error) {
    next(error)
  }
}
